import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { usaAmbienteIntegrazione } from "../../helpers/ambiente.mjs";
import { verificaCampoCifrato } from "../../helpers/cifratura.mjs";
import { UTENTI_SEED, accedi } from "../../helpers/sessione.mjs";

// #139, flusso Questionario informativo (C08_TP §6.2, integrazione tra sottosistemi):
// RF_MD_7 → RF_MD_9 → RF_TT_8 (bozza, uscita, rientro, invio) → COMPLETATO, risposte cifrate,
// nuovo invio rifiutato. Solo API dopo il seed, un passo per test, in ordine sullo stesso database.

// Paziente libero del seed (Maria Ferrari): medico e tutore del seed associati tramite API.
const PAZIENTE_ID = "665000000000000000000006";
const { MEDICO, TUTORE } = UTENTI_SEED;

const DOMANDE = [
  { testo: "Diagnosi principale", obbligatoria: true, tipoRisposta: "LIBERA" },
  {
    testo: "Il paziente vive da solo?",
    obbligatoria: true,
    tipoRisposta: "SCELTA_MULTIPLA",
    opzioni: ["Sì", "No"],
  },
  { testo: "Note del tutore", obbligatoria: false, tipoRisposta: "LIBERA" },
];
const BOZZA = ["Decadimento cognitivo lieve flusso", "", ""];
const RISPOSTE = [
  "Decadimento cognitivo lieve flusso",
  "No",
  "Segue una dieta ipocalorica flusso",
];

const percorsoQuestionari = `/api/doctor/patients/${PAZIENTE_ID}/questionnaires`;
const oid = (id) => new mongoose.Types.ObjectId(id);

let medico;
let tutore;
let qid;

const ambiente = usaAmbienteIntegrazione({
  nome: "flusso_questionario_informativo",
  async prepara({ baseUrl }) {
    const admin = await accedi(baseUrl, "AMMINISTRATORE");
    for (const [utente, ruolo] of [
      [MEDICO, "MEDICO"],
      [TUTORE, "TUTORE"],
    ]) {
      const risposta = await admin.post("/api/admin/associazioni", {
        pazienteId: PAZIENTE_ID,
        utenteId: utente.id,
        ruolo,
      });
      assert.equal(risposta.status, 201, `Associazione ${ruolo} (RF_AD_8)`);
    }
    medico = await accedi(baseUrl, "MEDICO");
    tutore = await accedi(baseUrl, "TUTORE");
  },
});

const leggiGrezzo = () =>
  ambiente.db.collection("questionari").findOne({ _id: oid(qid) });

test("Passo 1 – RF_MD_7 e RF_MD_9: il medico crea il questionario e lo invia al tutore", async () => {
  const creazione = await medico.post(percorsoQuestionari, {
    domande: DOMANDE,
  });
  assert.equal(creazione.status, 201);
  qid = (await creazione.json()).id;
  assert.equal((await leggiGrezzo()).stato, "CREATO");

  const invio = await medico.post(`${percorsoQuestionari}/${qid}/send`);
  assert.equal(invio.status, 200);
  assert.deepEqual(await invio.json(), { id: qid, stato: "DA_COMPLETARE" });

  const grezzo = await leggiGrezzo();
  assert.equal(grezzo.stato, "DA_COMPLETARE");
  assert.equal(grezzo.tipo, "QUESTIONARIO_INFORMATIVO");
  assert.deepEqual(grezzo.destinatari.map(String), [TUTORE.id]);
});

test("Passo 2 – RF_TT_8: il tutore salva una bozza cifrata, esce e rientra trovandola intatta", async () => {
  const bozza = await tutore.put(`/api/guardian/questionnaires/${qid}/draft`, {
    risposte: BOZZA,
  });
  assert.equal(bozza.status, 200);

  const grezzo = await leggiGrezzo();
  assert.equal(grezzo.stato, "DA_COMPLETARE");
  verificaCampoCifrato(grezzo, "bozzaRisposte", BOZZA[0]);

  assert.equal((await tutore.post("/api/auth/logout")).status, 200);
  tutore = await accedi(ambiente.baseUrl, "TUTORE");

  const riapertura = await tutore.get(`/api/guardian/questionnaires/${qid}`);
  assert.equal(riapertura.status, 200);
  const { questionario } = await riapertura.json();
  assert.equal(questionario.stato, "DA_COMPLETARE");
  assert.deepEqual(questionario.risposte, BOZZA);
});

test("Passo 3 – RF_TT_8 e RF_MD_8: il tutore invia, stato COMPLETATO, risposte cifrate e visibili al medico", async () => {
  const invio = await tutore.post(
    `/api/guardian/questionnaires/${qid}/submit`,
    {
      risposte: RISPOSTE,
    },
  );
  assert.equal(invio.status, 200);

  const grezzo = await leggiGrezzo();
  assert.equal(grezzo.stato, "COMPLETATO");
  assert.ok(grezzo.dataCompletamento instanceof Date);
  // Solo le risposte lunghe: "No" potrebbe comparire per caso nel testo cifrato in base64.
  verificaCampoCifrato(grezzo, "risposte", [RISPOSTE[0], RISPOSTE[2]]);

  const lettura = await medico.get(`${percorsoQuestionari}/${qid}`);
  assert.equal(lettura.status, 200);
  assert.deepEqual((await lettura.json()).risposte, RISPOSTE);
});

test("Passo 4 – nuovo invio rifiutato: né il tutore né il medico possono inviare di nuovo", async () => {
  const prima = await leggiGrezzo();

  const nuovaCompilazione = await tutore.post(
    `/api/guardian/questionnaires/${qid}/submit`,
    {
      risposte: ["Altra diagnosi flusso", "Sì", ""],
    },
  );
  assert.equal(nuovaCompilazione.status, 409);

  const nuovoInvio = await medico.post(`${percorsoQuestionari}/${qid}/send`);
  assert.equal(nuovoInvio.status, 409);

  assert.deepEqual(await leggiGrezzo(), prima);
});
