import assert from "node:assert/strict";
import { after, test } from "node:test";
import mongoose from "mongoose";
import { usaAmbienteIntegrazione } from "../helpers/ambiente.mjs";
import { accediConEmail } from "../helpers/sessione.mjs";
import { verificaCampoCifrato } from "../helpers/cifratura.mjs";
import { importaDaSrc } from "../helpers/risoluzione-ts.mjs";
import { FIXTURE, inserisciDatiDiTest } from "../fixtures/dati-di-test.mjs";

// TC_PZ_1.1–1.10 (C08_TP §7.2.3, C08_TCS §2.2.3, UC_PZ_1, RF_PZ_1, RF_PZ_6): un test per frame.
// Esiti attesi dal Test Plan, dal TCS e dal RAD. I pazienti P01, P02 e P03 del TCS sono i
// pazienti delle fixture con piano "Attivo", senza piano e con piano "Sospeso".
// Ogni test su P01 parte senza sessioni, perché è ammessa una sola sessione al giorno.
// Le parti visibili solo nell'interfaccia (pulsanti, finestre, titoli) sono nei test di sistema (#140).

const P01 = FIXTURE.PAZIENTE_PIANO_ATTIVO;
const P02 = FIXTURE.PAZIENTE_SENZA_PIANO_STIMOLAZIONE;
const P03 = FIXTURE.PAZIENTE_PIANO_SOSPESO;

const AVVIO = "/api/patient/sessions";
const risposte = (id) => `/api/patient/sessions/${id}/answers`;
const interruzione = (id) => `/api/patient/sessions/${id}/interrupt`;
const completamento = (id) => `/api/patient/sessions/${id}/complete`;

let pazienteP01;
let pazienteP02;
let pazienteP03;
let modelSessione;
let catalogo;

const ambiente = usaAmbienteIntegrazione({
  nome: "tc_pz_1",
  async prepara({ uri, baseUrl }) {
    await inserisciDatiDiTest(uri);
    // Connessione di default per leggere le sessioni decifrate tramite il model.
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
    modelSessione = await importaDaSrc("db/models/SessioneStimolazione");
    catalogo = await importaDaSrc("db/generatore/banche/incoraggiamenti");
    pazienteP01 = await accediConEmail(baseUrl, P01.email);
    pazienteP02 = await accediConEmail(baseUrl, P02.email);
    pazienteP03 = await accediConEmail(baseUrl, P03.email);
  },
});

after(async () => {
  await mongoose.connection.close();
});

const sessioni = () => ambiente.db.collection("sessioniStimolazione");
const filtroPaziente = (paziente) => ({ paziente: new mongoose.Types.ObjectId(paziente.id) });

async function azzeraSessioniP01() {
  await sessioni().deleteMany(filtroPaziente(P01));
}

/** Sessione decifrata dal model, con soluzioni e risposte salvate. */
async function leggiSessione(sessioneId) {
  const sessione = await modelSessione.getSessionePaziente(P01.id, sessioneId);
  assert.ok(sessione, `Sessione ${sessioneId} non trovata nel database`);
  return sessione;
}

async function avviaSessioneP01() {
  const risposta = await pazienteP01.post(AVVIO);
  assert.equal(risposta.status, 201, "Avvio della sessione di P01 non riuscito");
  const corpo = await risposta.json();
  assert.ok(corpo.esercizio, "La sessione appena avviata non presenta il primo esercizio");
  return corpo;
}

async function soluzioneDi(sessioneId, esercizioId) {
  const sessione = await leggiSessione(sessioneId);
  const esercizio = sessione.esercizi.find((voce) => voce.id === esercizioId);
  assert.ok(esercizio, `Esercizio ${esercizioId} non presente nella sessione`);
  const errata = esercizio.opzioniRisposta.find((opzione) => opzione !== esercizio.rispostaCorretta);
  assert.ok(errata, "L'esercizio non ha un'opzione errata");
  return { corretta: esercizio.rispostaCorretta, errata };
}

async function inviaRisposta(sessioneId, esercizioId, rispostaData, tentativo) {
  return pazienteP01.post(risposte(sessioneId), { esercizioId, rispostaData, tentativo });
}

async function risposteSalvate(sessioneId, esercizioId) {
  const sessione = await leggiSessione(sessioneId);
  return sessione.esercizi.find((voce) => voce.id === esercizioId).risposte;
}

/** Risponde correttamente a tutti gli esercizi e restituisce i corpi delle risposte. */
async function rispondiCorrettamenteATutti(sessioneId, primoEsercizio) {
  const esiti = [];
  let esercizio = primoEsercizio;
  while (esercizio) {
    const { corretta } = await soluzioneDi(sessioneId, esercizio.id);
    const risposta = await inviaRisposta(sessioneId, esercizio.id, corretta, 1);
    assert.equal(risposta.status, 200);
    const corpo = await risposta.json();
    esiti.push(corpo);
    esercizio = corpo.prossimoEsercizio;
  }
  return esiti;
}

function iniziaConFraseDelCatalogo(testo) {
  return catalogo.APERTURE_AIUTO.some((apertura) => testo.startsWith(apertura));
}

test("TC_PZ_1.1 – paziente senza piano: avvio rifiutato (404) e nessuna sessione creata", async () => {
  const risposta = await pazienteP02.post(AVVIO);

  assert.equal(risposta.status, 404);
  assert.equal((await risposta.json()).errore, "Non hai ancora un piano di stimolazione assegnato.");
  assert.equal(await sessioni().countDocuments(filtroPaziente(P02)), 0);
});

test("TC_PZ_1.2 – piano sospeso: avvio rifiutato (409) e nessuna sessione creata", async () => {
  const risposta = await pazienteP03.post(AVVIO);

  assert.equal(risposta.status, 409);
  assert.equal((await risposta.json()).errore, "Il tuo piano di stimolazione è al momento sospeso.");
  assert.equal(await sessioni().countDocuments(filtroPaziente(P03)), 0);
});

test("TC_PZ_1.3 – sessione di oggi già completata: avvio rifiutato (409) e nessuna nuova sessione", async () => {
  await azzeraSessioniP01();
  const avvio = await avviaSessioneP01();
  await rispondiCorrettamenteATutti(avvio.sessioneId, avvio.esercizio);
  assert.equal((await pazienteP01.post(completamento(avvio.sessioneId))).status, 200);

  const risposta = await pazienteP01.post(AVVIO);

  assert.equal(risposta.status, 409);
  assert.equal((await risposta.json()).errore, "Hai già completato la sessione di oggi.");
  assert.equal(await sessioni().countDocuments(filtroPaziente(P01)), 1);
});

test("TC_PZ_1.4 – nessuna opzione selezionata: risposta rifiutata e nulla salvato", async () => {
  await azzeraSessioniP01();
  const { sessioneId, esercizio } = await avviaSessioneP01();

  const risposta = await inviaRisposta(sessioneId, esercizio.id, "", 1);

  assert.equal(risposta.status, 400);
  assert.deepEqual(await risposteSalvate(sessioneId, esercizio.id), []);
});

test("TC_PZ_1.5 – risposta errata al primo tentativo: salvata errata, aiuto 1 di 2, stesso esercizio", async () => {
  await azzeraSessioniP01();
  const { sessioneId, esercizio } = await avviaSessioneP01();
  const { errata } = await soluzioneDi(sessioneId, esercizio.id);

  const risposta = await inviaRisposta(sessioneId, esercizio.id, errata, 1);

  assert.equal(risposta.status, 200);
  const corpo = await risposta.json();
  assert.equal(corpo.corretta, false);
  assert.equal(corpo.livelloAiuto, 1);
  assert.equal(typeof corpo.aiuto, "string");
  assert.ok(iniziaConFraseDelCatalogo(corpo.aiuto), `Aiuto fuori dal catalogo empatico: "${corpo.aiuto}"`);
  assert.equal(corpo.esercizioConcluso, false);
  assert.equal(corpo.esercizioId, esercizio.id);
  assert.equal(corpo.prossimoEsercizio, null);

  const salvate = await risposteSalvate(sessioneId, esercizio.id);
  assert.equal(salvate.length, 1);
  assert.equal(salvate[0].confermata, true);
  assert.equal(salvate[0].corretta, false);
});

test("TC_PZ_1.6 – nuova risposta errata dopo l'aiuto 1: salvata errata, aiuto 2 di 2, stesso esercizio", async () => {
  await azzeraSessioniP01();
  const { sessioneId, esercizio } = await avviaSessioneP01();
  const { errata } = await soluzioneDi(sessioneId, esercizio.id);
  const primo = await (await inviaRisposta(sessioneId, esercizio.id, errata, 1)).json();

  const risposta = await inviaRisposta(sessioneId, esercizio.id, errata, 2);

  assert.equal(risposta.status, 200);
  const corpo = await risposta.json();
  assert.equal(corpo.corretta, false);
  assert.equal(corpo.livelloAiuto, 2);
  assert.equal(typeof corpo.aiuto, "string");
  assert.ok(iniziaConFraseDelCatalogo(corpo.aiuto), `Aiuto fuori dal catalogo empatico: "${corpo.aiuto}"`);
  assert.notEqual(corpo.aiuto, primo.aiuto, "Il secondo aiuto deve essere diverso dal primo");
  assert.equal(corpo.esercizioConcluso, false);
  assert.equal(corpo.esercizioId, esercizio.id);

  const salvate = await risposteSalvate(sessioneId, esercizio.id);
  assert.equal(salvate.length, 2);
  assert.ok(salvate.every((voce) => voce.confermata && !voce.corretta));
});

test("TC_PZ_1.7 – errata anche dopo l'aiuto 2: aiuti esauriti, messaggio empatico ed esercizio successivo", async () => {
  await azzeraSessioniP01();
  const { sessioneId, esercizio } = await avviaSessioneP01();
  const { errata } = await soluzioneDi(sessioneId, esercizio.id);
  await inviaRisposta(sessioneId, esercizio.id, errata, 1);
  await inviaRisposta(sessioneId, esercizio.id, errata, 2);

  const risposta = await inviaRisposta(sessioneId, esercizio.id, errata, 3);

  assert.equal(risposta.status, 200);
  const corpo = await risposta.json();
  assert.equal(corpo.esercizioConcluso, true);
  assert.ok(
    catalogo.FEEDBACK_AIUTI_ESAURITI.includes(corpo.feedback),
    `Messaggio fuori dal catalogo empatico: "${corpo.feedback}"`,
  );
  assert.ok(corpo.prossimoEsercizio, "Dopo gli aiuti esauriti deve essere presentato l'esercizio successivo");
  assert.notEqual(corpo.prossimoEsercizio.id, esercizio.id);

  assert.equal((await risposteSalvate(sessioneId, esercizio.id)).length, 3);
});

test("TC_PZ_1.8 – uscita volontaria: risposte confermate salvate, sessione interrotta e non ripresa", async () => {
  await azzeraSessioniP01();
  const { sessioneId, esercizio } = await avviaSessioneP01();
  const { corretta } = await soluzioneDi(sessioneId, esercizio.id);
  assert.equal((await inviaRisposta(sessioneId, esercizio.id, corretta, 1)).status, 200);

  const uscita = await pazienteP01.post(interruzione(sessioneId));

  assert.equal(uscita.status, 200);
  const sessione = await leggiSessione(sessioneId);
  assert.equal(sessione.stato, "INTERROTTA");
  const salvate = sessione.esercizi.find((voce) => voce.id === esercizio.id).risposte;
  assert.equal(salvate.length, 1);
  assert.equal(salvate[0].confermata, true);
  assert.equal(salvate[0].corretta, true);

  // 5.a4: nessuna ripresa dal punto di interruzione e la sessione non risulta completata.
  assert.equal((await pazienteP01.post(completamento(sessioneId))).status, 409);
  const nuovoAvvio = await pazienteP01.post(AVVIO);
  const corpoNuovoAvvio = nuovoAvvio.ok ? await nuovoAvvio.json() : null;
  assert.notEqual(corpoNuovoAvvio?.sessioneId, sessioneId, "La sessione interrotta non deve essere ripresa");
  assert.equal((await leggiSessione(sessioneId)).stato, "INTERROTTA");
});

test("TC_PZ_1.9 – connessione interrotta: risposte confermate salvate, invio ripetuto e ripresa dall'esercizio corrente", async () => {
  await azzeraSessioniP01();
  const { sessioneId, esercizio: primo } = await avviaSessioneP01();
  const soluzionePrimo = await soluzioneDi(sessioneId, primo.id);
  const esitoPrimo = await (await inviaRisposta(sessioneId, primo.id, soluzionePrimo.corretta, 1)).json();
  const secondo = esitoPrimo.prossimoEsercizio;
  assert.ok(secondo, "Dopo il primo esercizio deve essere presentato il secondo");
  const soluzioneSecondo = await soluzioneDi(sessioneId, secondo.id);

  // La conferma del secondo esercizio parte, ma la risposta del server non arriva al client.
  await inviaRisposta(sessioneId, secondo.id, soluzioneSecondo.corretta, 1);

  // Al ripristino la risposta in sospeso viene inviata di nuovo ("Riprova").
  const reinvio = await inviaRisposta(sessioneId, secondo.id, soluzioneSecondo.corretta, 1);
  assert.equal(reinvio.status, 200);
  assert.equal((await reinvio.json()).corretta, true);

  // Il 100% delle risposte confermate è salvato, senza duplicati dovuti al nuovo invio.
  const sessione = await leggiSessione(sessioneId);
  const primoSalvato = sessione.esercizi.find((voce) => voce.id === primo.id).risposte;
  const secondoSalvato = sessione.esercizi.find((voce) => voce.id === secondo.id).risposte;
  assert.equal(primoSalvato.length, 1);
  assert.equal(primoSalvato[0].confermata, true);
  assert.equal(secondoSalvato.length, 1);
  assert.equal(secondoSalvato[0].confermata, true);

  // La sessione prosegue dal primo esercizio non confermato.
  const ripresa = await pazienteP01.post(AVVIO);
  assert.equal(ripresa.status, 200);
  const corpo = await ripresa.json();
  assert.equal(corpo.sessioneId, sessioneId);
  assert.equal(corpo.ripresa, true);
  assert.equal(corpo.indice, 2);
  assert.notEqual(corpo.esercizio.id, primo.id);
  assert.notEqual(corpo.esercizio.id, secondo.id);
});

test("TC_PZ_1.10 – tutte le risposte corrette: sessione completata, risultati cifrati e storico aggiornato", async () => {
  await azzeraSessioniP01();
  const { sessioneId, esercizio, totale } = await avviaSessioneP01();

  const esiti = await rispondiCorrettamenteATutti(sessioneId, esercizio);
  assert.equal(esiti.length, totale);
  for (const esito of esiti) {
    assert.equal(esito.corretta, true);
    assert.ok(
      catalogo.FEEDBACK_CORRETTO.includes(esito.feedback),
      `Messaggio fuori dal catalogo: "${esito.feedback}"`,
    );
  }
  assert.equal(esiti.at(-1).sequenzaCompletata, true);

  const conclusione = await pazienteP01.post(completamento(sessioneId));

  assert.equal(conclusione.status, 200);
  const corpo = await conclusione.json();
  assert.equal(corpo.messaggio, "Sessione completata correttamente");
  assert.equal(typeof corpo.punteggio, "number");

  // RNF_FUN_4: nel documento grezzo né le risposte né il punteggio sono leggibili in chiaro.
  const grezzo = await sessioni().findOne({ _id: new mongoose.Types.ObjectId(sessioneId) });
  assert.equal(grezzo.stato, "COMPLETATA");
  assert.ok(
    grezzo.esercizi.every((voce) => voce.risposte.length > 0 && voce.risposte.every((r) => typeof r === "string")),
    "Ogni risposta deve essere salvata come testo cifrato",
  );
  verificaCampoCifrato(grezzo, "esercizi.risposte", ['"rispostaData"', '"corretta"']);
  assert.equal(typeof grezzo.punteggio, "string", "Il punteggio deve essere salvato cifrato");
  assert.ok(Number.isNaN(Number(grezzo.punteggio)), "Il punteggio è salvato in chiaro");
  assert.equal((await leggiSessione(sessioneId)).punteggio, corpo.punteggio);

  // Passo 8: lo storico dell'andamento contiene la sessione completata con il suo punteggio.
  const storico = await pazienteP01.get("/api/patient/progress");
  assert.equal(storico.status, 200);
  const { sessioni: elenco } = await storico.json();
  const voce = elenco.find((sessione) => sessione.id === sessioneId);
  assert.ok(voce, "La sessione completata non compare nello storico");
  assert.equal(voce.stato, "COMPLETATA");
  assert.equal(voce.punteggio, corpo.punteggio);
});
