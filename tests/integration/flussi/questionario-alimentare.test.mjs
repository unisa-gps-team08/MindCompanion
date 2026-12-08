import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { usaAmbienteIntegrazione } from "../../helpers/ambiente.mjs";
import { verificaCampoCifrato } from "../../helpers/cifratura.mjs";
import {
  UTENTI_SEED,
  accedi,
  accediConEmail,
} from "../../helpers/sessione.mjs";

// #139, flusso Questionario alimentare (C08_TP §6.2, integrazione tra sottosistemi):
// RF_NT_3 (paziente senza tutori, quindi destinatario il paziente) → RF_PZ_4 (bozza, uscita,
// rientro, invio) → COMPLETATO e risposte cifrate. Solo API dopo il seed, un passo per test.

// Paziente libero del seed (Nicola Ruggiero): solo il nutrizionista del seed, associato via API.
const PAZIENTE = {
  id: "66500000000000000000003a",
  email: "paziente31@mindcompanion.test",
};
const { NUTRIZIONISTA } = UTENTI_SEED;

const DOMANDE = [
  {
    testo: "Quanti pasti fai al giorno?",
    obbligatoria: true,
    tipoRisposta: "LIBERA",
  },
  {
    testo: "Hai intolleranze alimentari?",
    obbligatoria: true,
    tipoRisposta: "SCELTA_MULTIPLA",
    opzioni: ["Sì", "No"],
  },
];
const BOZZA = ["4 pasti flusso", ""];
const RISPOSTE = ["4 pasti flusso", "No"];

const percorsoQuestionari = `/api/nutritionist/patients/${PAZIENTE.id}/questionnaires`;
const oid = (id) => new mongoose.Types.ObjectId(id);

let nutrizionista;
let paziente;
let qid;

const ambiente = usaAmbienteIntegrazione({
  nome: "flusso_questionario_alimentare",
  async prepara({ baseUrl }) {
    const admin = await accedi(baseUrl, "AMMINISTRATORE");
    const associazione = await admin.post("/api/admin/associazioni", {
      pazienteId: PAZIENTE.id,
      utenteId: NUTRIZIONISTA.id,
      ruolo: "NUTRIZIONISTA",
    });
    assert.equal(
      associazione.status,
      201,
      "Associazione del nutrizionista (RF_AD_8)",
    );
    nutrizionista = await accedi(baseUrl, "NUTRIZIONISTA");
    paziente = await accediConEmail(baseUrl, PAZIENTE.email);
  },
});

const leggiGrezzo = () =>
  ambiente.db.collection("questionari").findOne({ _id: oid(qid) });

test("Passo 1 – RF_NT_3: il nutrizionista crea il questionario e lo invia al paziente senza tutori", async () => {
  const creazione = await nutrizionista.post(percorsoQuestionari, {
    domande: DOMANDE,
  });
  assert.equal(creazione.status, 201);
  qid = (await creazione.json()).id;
  assert.equal((await leggiGrezzo()).stato, "CREATO");

  const invio = await nutrizionista.post(`${percorsoQuestionari}/${qid}/send`);
  assert.equal(invio.status, 200);

  const grezzo = await leggiGrezzo();
  assert.equal(grezzo.stato, "DA_COMPLETARE");
  assert.equal(grezzo.tipo, "QUESTIONARIO_ALIMENTARE");
  assert.deepEqual(grezzo.destinatari.map(String), [PAZIENTE.id]);
});

test("Passo 2 – RF_PZ_4: il paziente salva una bozza cifrata, esce e rientra trovandola intatta", async () => {
  const bozza = await paziente.put(`/api/patient/questionnaires/${qid}/draft`, {
    risposte: BOZZA,
  });
  assert.equal(bozza.status, 200);

  const grezzo = await leggiGrezzo();
  assert.equal(grezzo.stato, "DA_COMPLETARE");
  verificaCampoCifrato(grezzo, "bozzaRisposte", BOZZA[0]);

  assert.equal((await paziente.post("/api/auth/logout")).status, 200);
  paziente = await accediConEmail(ambiente.baseUrl, PAZIENTE.email);

  const riapertura = await paziente.get(`/api/patient/questionnaires/${qid}`);
  assert.equal(riapertura.status, 200);
  const { questionario } = await riapertura.json();
  assert.equal(questionario.stato, "DA_COMPLETARE");
  assert.deepEqual(questionario.risposte, BOZZA);
});

test("Passo 3 – RF_PZ_4 e RF_NT_2: il paziente invia, stato COMPLETATO e risposte cifrate", async () => {
  const invio = await paziente.post(
    `/api/patient/questionnaires/${qid}/submit`,
    {
      risposte: RISPOSTE,
    },
  );
  assert.equal(invio.status, 200);

  const grezzo = await leggiGrezzo();
  assert.equal(grezzo.stato, "COMPLETATO");
  assert.ok(grezzo.dataCompletamento instanceof Date);
  verificaCampoCifrato(grezzo, "risposte", RISPOSTE[0]);

  const lettura = await nutrizionista.get(`${percorsoQuestionari}/${qid}`);
  assert.equal(lettura.status, 200);
  assert.deepEqual((await lettura.json()).risposte, RISPOSTE);
});
