import assert from "node:assert/strict";
import { after, test } from "node:test";
import mongoose from "mongoose";
import { usaAmbienteIntegrazione } from "../../helpers/ambiente.mjs";
import { verificaCampoCifrato } from "../../helpers/cifratura.mjs";
import { importaDaSrc } from "../../helpers/risoluzione-ts.mjs";
import {
  UTENTI_SEED,
  accedi,
  accediConEmail,
} from "../../helpers/sessione.mjs";

// #139, flusso Stimolazione cognitiva (C08_TP §6.2, integrazione tra sottosistemi):
// RF_AD_8 → RF_MD_1 → RF_PZ_1 con RF_PZ_6 → RF_MD_4 → nuova sessione con i parametri rivisti.
// Solo API dopo il seed, un passo per test, in ordine sullo stesso database. Le soluzioni si
// leggono dal model, perché l'API non le espone mai al paziente.

// Paziente libero del seed (Nicola Ruggiero): nessun medico, nutrizionista o tutore.
const PAZIENTE = {
  id: "66500000000000000000003a",
  email: "paziente31@mindcompanion.test",
};
const { MEDICO } = UTENTI_SEED;
const PARAMETRI_INIZIALI = { livelloDifficolta: 2, numeroEsercizi: 5 };
const PARAMETRI_RIVISTI = { livelloDifficolta: 3, numeroEsercizi: 7 };

const percorsoPiano = `/api/doctor/patients/${PAZIENTE.id}/stimulation-plan`;
const oid = (id) => new mongoose.Types.ObjectId(id);

let admin;
let medico;
let paziente;
let modelSessione;
let idPiano;
let idPrimaSessione;

const ambiente = usaAmbienteIntegrazione({
  nome: "flusso_stimolazione_cognitiva",
  async prepara({ uri, baseUrl }) {
    // Connessione di default per leggere le sessioni decifrate tramite il model.
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
    modelSessione = await importaDaSrc("db/models/SessioneStimolazione");
    admin = await accedi(baseUrl, "AMMINISTRATORE");
    medico = await accedi(baseUrl, "MEDICO");
    paziente = await accediConEmail(baseUrl, PAZIENTE.email);
  },
});

after(async () => {
  await mongoose.connection.close();
});

const pianiDelPaziente = () =>
  ambiente.db
    .collection("pianiStimolazione")
    .find({ paziente: oid(PAZIENTE.id) })
    .toArray();
const sessioniDelPaziente = () =>
  ambiente.db
    .collection("sessioniStimolazione")
    .find({ paziente: oid(PAZIENTE.id) })
    .toArray();

async function esercizioDecifrato(sessioneId, esercizioId) {
  const sessione = await modelSessione.getSessionePaziente(
    PAZIENTE.id,
    sessioneId,
  );
  const esercizio = sessione.esercizi.find((voce) => voce.id === esercizioId);
  assert.ok(esercizio, `Esercizio ${esercizioId} non presente nella sessione`);
  return esercizio;
}

async function rispondi(sessioneId, esercizioId, rispostaData, tentativo) {
  const risposta = await paziente.post(
    `/api/patient/sessions/${sessioneId}/answers`,
    {
      esercizioId,
      rispostaData,
      tentativo,
    },
  );
  assert.equal(risposta.status, 200);
  return risposta.json();
}

test("Passo 1 – RF_AD_8: l'amministratore associa il medico al paziente libero", async () => {
  const risposta = await admin.post("/api/admin/associazioni", {
    pazienteId: PAZIENTE.id,
    utenteId: MEDICO.id,
    ruolo: "MEDICO",
  });
  assert.equal(risposta.status, 201);

  const salvato = await ambiente.db
    .collection("utenti")
    .findOne({ _id: oid(PAZIENTE.id) });
  assert.equal(String(salvato.medico), MEDICO.id);
});

test("Passo 2 – RF_MD_1: il medico associato crea il piano di stimolazione Attivo", async () => {
  const risposta = await medico.post(percorsoPiano, PARAMETRI_INIZIALI);
  assert.equal(risposta.status, 201);
  const { piano } = await risposta.json();
  assert.equal(piano.stato, "ATTIVO");
  idPiano = piano.id;

  const salvati = await pianiDelPaziente();
  assert.equal(salvati.length, 1);
  assert.equal(salvati[0].stato, "ATTIVO");
  assert.equal(
    salvati[0].livelloDifficolta,
    PARAMETRI_INIZIALI.livelloDifficolta,
  );
  assert.equal(salvati[0].numeroEsercizi, PARAMETRI_INIZIALI.numeroEsercizi);
});

test("Passo 3 – RF_PZ_1 e RF_PZ_6: il paziente svolge una sessione completa con un aiuto", async () => {
  const avvio = await paziente.post("/api/patient/sessions");
  assert.equal(avvio.status, 201);
  const {
    sessioneId,
    esercizio: primo,
    totale,
    livelloDifficolta,
  } = await avvio.json();
  idPrimaSessione = sessioneId;
  assert.equal(totale, PARAMETRI_INIZIALI.numeroEsercizi);
  assert.equal(livelloDifficolta, PARAMETRI_INIZIALI.livelloDifficolta);

  // Primo esercizio: risposta errata, aiuto 1 (RF_PZ_6), poi risposta corretta.
  const { rispostaCorretta, opzioniRisposta } = await esercizioDecifrato(
    sessioneId,
    primo.id,
  );
  const errata = opzioniRisposta.find(
    (opzione) => opzione !== rispostaCorretta,
  );
  const conAiuto = await rispondi(sessioneId, primo.id, errata, 1);
  assert.equal(conAiuto.corretta, false);
  assert.equal(conAiuto.livelloAiuto, 1);
  assert.equal(typeof conAiuto.aiuto, "string");

  let esito = await rispondi(sessioneId, primo.id, rispostaCorretta, 2);
  assert.equal(esito.corretta, true);
  let esercizi = 1;
  while (esito.prossimoEsercizio) {
    const prossimo = esito.prossimoEsercizio;
    const { rispostaCorretta: corretta } = await esercizioDecifrato(
      sessioneId,
      prossimo.id,
    );
    esito = await rispondi(sessioneId, prossimo.id, corretta, 1);
    esercizi += 1;
  }
  assert.equal(esercizi, totale);
  assert.equal(esito.sequenzaCompletata, true);

  const conclusione = await paziente.post(
    `/api/patient/sessions/${sessioneId}/complete`,
  );
  assert.equal(conclusione.status, 200);

  const [grezza] = await sessioniDelPaziente();
  assert.equal(String(grezza._id), sessioneId);
  assert.equal(grezza.stato, "COMPLETATA");
  assert.equal(String(grezza.piano), idPiano);
  verificaCampoCifrato(grezza, "esercizi.risposte", [
    '"rispostaData"',
    '"corretta"',
  ]);
  const salvata = await modelSessione.getSessionePaziente(
    PAZIENTE.id,
    sessioneId,
  );
  assert.equal(
    salvata.esercizi[0].risposte.length,
    2,
    "Risposta errata e risposta dopo l'aiuto",
  );
});

test("Passo 4 – RF_MD_4: il medico revisiona livello e numero di esercizi", async () => {
  const risposta = await medico.put(percorsoPiano, PARAMETRI_RIVISTI);
  assert.equal(risposta.status, 200);

  const [salvato] = await pianiDelPaziente();
  assert.equal(String(salvato._id), idPiano);
  assert.equal(salvato.stato, "ATTIVO");
  assert.equal(salvato.livelloDifficolta, PARAMETRI_RIVISTI.livelloDifficolta);
  assert.equal(salvato.numeroEsercizi, PARAMETRI_RIVISTI.numeroEsercizi);
  assert.ok(salvato.dataUltimaRevisione instanceof Date);
});

test("Passo 5 – RF_PZ_1: la sessione del giorno dopo usa i parametri rivisti", async () => {
  // È ammessa una sola sessione al giorno: si sposta al giorno prima la data della sessione già
  // svolta, l'unico intervento diretto sul database, per simulare il passaggio al giorno dopo.
  const ieri = new Date(Date.now() - 24 * 60 * 60 * 1000);
  await ambiente.db
    .collection("sessioniStimolazione")
    .updateOne({ _id: oid(idPrimaSessione) }, { $set: { data: ieri } });

  const avvio = await paziente.post("/api/patient/sessions");
  assert.equal(avvio.status, 201);
  const { sessioneId, totale, livelloDifficolta } = await avvio.json();
  assert.notEqual(sessioneId, idPrimaSessione);
  assert.equal(totale, PARAMETRI_RIVISTI.numeroEsercizi);
  assert.equal(livelloDifficolta, PARAMETRI_RIVISTI.livelloDifficolta);

  const nuova = await modelSessione.getSessionePaziente(
    PAZIENTE.id,
    sessioneId,
  );
  assert.equal(nuova.esercizi.length, PARAMETRI_RIVISTI.numeroEsercizi);
  assert.equal(nuova.livelloDifficolta, PARAMETRI_RIVISTI.livelloDifficolta);
});
