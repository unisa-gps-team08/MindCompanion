import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { usaAmbienteIntegrazione } from "../helpers/ambiente.mjs";
import { accediConEmail, UTENTI_SEED } from "../helpers/sessione.mjs";
import { FIXTURE, inserisciDatiDiTest } from "../fixtures/dati-di-test.mjs";

// TC_MD_4.1–4.14 (C08_TP §7.2.2, UC_MD_1, RF_MD_4, issue #182): un test per frame, con esiti
// attesi dall'oracolo del Test Plan. M01 è il medico del seed. P01, P02 e P03 sono i pazienti
// delle fixture associati a M01: con piano "Attivo" (livello 2, 8 esercizi), senza piano e con
// piano "Sospeso". P04 è un paziente associato a M02 (il secondo medico delle fixture) con piano
// "Attivo", aggiunto da questo file per TC_MD_4.1. Le parti visibili solo nell'interfaccia (pulsanti,
// avvisi del modulo, campi in rosso, finestra di conferma) sono nei test di sistema (#140); qui si
// verificano la risposta della PUT e lo stato di MongoDB.

const MESSAGGIO_CAMPI_NON_VALIDI =
  "Compila correttamente tutti i parametri obbligatori prima di confermare.";
const MESSAGGIO_LIVELLO_FUORI_INTERVALLO =
  "Il livello di difficoltà deve essere compreso tra 1 e 5.";
const MESSAGGIO_ESERCIZI_FUORI_INTERVALLO =
  "Il numero di esercizi deve essere compreso tra 5 e 20.";

const P01 = FIXTURE.PAZIENTE_PIANO_ATTIVO;
const P02 = FIXTURE.PAZIENTE_SENZA_PIANO_STIMOLAZIONE;
const P03 = FIXTURE.PAZIENTE_PIANO_SOSPESO;
const P04 = { id: "665000000000000000000941", email: "paz.revisione.medicosecondo@mindcompanion.test" };
const PIANO_P04 = "665000000000000000000942";

const percorsoPiano = (paziente) =>
  `/api/doctor/patients/${encodeURIComponent(paziente.id)}/stimulation-plan`;

let medicoM01;

const ambiente = usaAmbienteIntegrazione({
  nome: "tc_md_4",
  async prepara({ uri, db, baseUrl }) {
    await inserisciDatiDiTest(uri);
    // Lo schema richiede passwordHash: si riusa quello fittizio di un utente del seed.
    const { passwordHash } = await db
      .collection("utenti")
      .findOne({ email: UTENTI_SEED.MEDICO.email });
    await db.collection("utenti").insertOne({
      _id: new mongoose.Types.ObjectId(P04.id),
      nome: "Paziente",
      cognome: "Revisione",
      codiceFiscale: "PZNRVS48A01H703P",
      email: P04.email,
      dataNascita: new Date("1948-01-01T00:00:00Z"),
      passwordHash,
      passwordTemporanea: false,
      ruolo: "PAZIENTE",
      livelloTesto: "NORMALE",
      medico: new mongoose.Types.ObjectId(FIXTURE.SECONDO_MEDICO.id),
      nutrizionista: null,
      tutori: [],
    });
    await db.collection("pianiStimolazione").insertOne({
      _id: new mongoose.Types.ObjectId(PIANO_P04),
      paziente: new mongoose.Types.ObjectId(P04.id),
      stato: "ATTIVO",
      livelloDifficolta: 2,
      numeroEsercizi: 8,
      dataCreazione: new Date("2026-11-01T00:00:00Z"),
      dataUltimaRevisione: null,
    });
    medicoM01 = await accediConEmail(baseUrl, UTENTI_SEED.MEDICO.email);
  },
});

const pianiDi = (paziente) =>
  ambiente.db
    .collection("pianiStimolazione")
    .find({ paziente: new mongoose.Types.ObjectId(paziente.id) })
    .toArray();

/** Invia la revisione e verifica codice, messaggio e piani del paziente invariati su MongoDB. */
async function assertRevisioneRifiutata(paziente, parametri, status, errore) {
  const prima = await pianiDi(paziente);
  const risposta = await medicoM01.put(percorsoPiano(paziente), parametri);
  assert.equal(risposta.status, status);
  assert.equal((await risposta.json()).errore, errore);
  assert.deepEqual(await pianiDi(paziente), prima);
}

/** Revisione di P01 con un parametro non valido: 400, messaggio del campo e piano invariato. */
async function assertParametroRifiutato(parametri, campo, messaggio, conAvvisoApi = true) {
  const prima = await pianiDi(P01);
  const risposta = await medicoM01.put(percorsoPiano(P01), parametri);
  assert.equal(risposta.status, 400);
  const corpo = await risposta.json();
  if (conAvvisoApi) assert.equal(corpo.errore, MESSAGGIO_CAMPI_NON_VALIDI);
  assert.equal(corpo.campi?.[campo], messaggio);
  assert.deepEqual(await pianiDi(P01), prima);
}

test("TC_MD_4.1 – paziente non associato al medico: 403 e piano invariato", async () => {
  await assertRevisioneRifiutata(
    P04,
    { livelloDifficolta: 3, numeroEsercizi: 10 },
    403,
    "Accesso negato: il paziente non è associato al tuo profilo.",
  );
});

test("TC_MD_4.2 – paziente senza piano: 404 e nessun piano creato", async () => {
  await assertRevisioneRifiutata(
    P02,
    { livelloDifficolta: 3, numeroEsercizi: 10 },
    404,
    "Il paziente non ha ancora un piano di stimolazione.",
  );
  assert.equal((await pianiDi(P02)).length, 0);
});

test("TC_MD_4.3 – piano sospeso: 409 e piano ancora Sospeso e invariato", async () => {
  await assertRevisioneRifiutata(
    P03,
    { livelloDifficolta: 3, numeroEsercizi: 10 },
    409,
    "Il piano di stimolazione è sospeso: riattivalo prima di modificarne i parametri.",
  );
  assert.equal((await pianiDi(P03))[0].stato, "SOSPESO");
});

test(
  "TC_MD_4.4 – \"Esci senza salvare\" scarta le modifiche",
  {
    skip: "\"Esci senza salvare\" non invia richieste al server: il flusso 9.a1–9.a2 si verifica solo nell'interfaccia ed è coperto dai test di sistema (#140).",
  },
  () => {},
);

test("TC_MD_4.5 – livello di difficoltà vuoto rifiutato", async () => {
  await assertParametroRifiutato(
    { livelloDifficolta: "", numeroEsercizi: 10 },
    "livelloDifficolta",
    "Inserisci il livello di difficoltà.",
  );
});

test("TC_MD_4.6 – livello di difficoltà non intero rifiutato", async () => {
  await assertParametroRifiutato(
    { livelloDifficolta: 2.5, numeroEsercizi: 10 },
    "livelloDifficolta",
    "Il livello di difficoltà deve essere un numero intero.",
  );
});

test("TC_MD_4.7 – livello di difficoltà < 1 rifiutato", async () => {
  await assertParametroRifiutato(
    { livelloDifficolta: 0, numeroEsercizi: 10 },
    "livelloDifficolta",
    MESSAGGIO_LIVELLO_FUORI_INTERVALLO,
  );
});

test("TC_MD_4.8 – livello di difficoltà > 5 rifiutato", async () => {
  await assertParametroRifiutato(
    { livelloDifficolta: 6, numeroEsercizi: 10 },
    "livelloDifficolta",
    MESSAGGIO_LIVELLO_FUORI_INTERVALLO,
  );
});

// TC_MD_4.9–4.12: l'oracolo descrive l'avviso del modulo ("…prima di salvare.") e il campo in
// rosso, parti di interfaccia (#140). Qui si verificano il rifiuto, il messaggio del campo e il
// piano invariato.
test("TC_MD_4.9 – numero di esercizi vuoto rifiutato", async () => {
  await assertParametroRifiutato(
    { livelloDifficolta: 3, numeroEsercizi: "" },
    "numeroEsercizi",
    "Inserisci il numero di esercizi.",
    false,
  );
});

test("TC_MD_4.10 – numero di esercizi non intero rifiutato", async () => {
  await assertParametroRifiutato(
    { livelloDifficolta: 3, numeroEsercizi: 7.5 },
    "numeroEsercizi",
    "Il numero di esercizi deve essere un numero intero.",
    false,
  );
});

test("TC_MD_4.11 – numero di esercizi < 5 rifiutato", async () => {
  await assertParametroRifiutato(
    { livelloDifficolta: 3, numeroEsercizi: 4 },
    "numeroEsercizi",
    MESSAGGIO_ESERCIZI_FUORI_INTERVALLO,
    false,
  );
});

test("TC_MD_4.12 – numero di esercizi > 20 rifiutato", async () => {
  await assertParametroRifiutato(
    { livelloDifficolta: 3, numeroEsercizi: 21 },
    "numeroEsercizi",
    MESSAGGIO_ESERCIZI_FUORI_INTERVALLO,
    false,
  );
});

test(
  "TC_MD_4.13 – errore di connessione durante il salvataggio",
  {
    skip: "La connessione interrotta e i valori conservati nel modulo si verificano solo nell'interfaccia: il frame è coperto dai test di sistema (#140), qui andrebbe simulato.",
  },
  () => {},
);

test("TC_MD_4.14 – revisione riuscita: livello 3, 10 esercizi, ultima revisione e stato Attivo", async () => {
  const [prima] = await pianiDi(P01);
  const risposta = await medicoM01.put(percorsoPiano(P01), {
    livelloDifficolta: 3,
    numeroEsercizi: 10,
  });
  assert.equal(risposta.status, 200);
  const { piano } = await risposta.json();
  assert.equal(piano.stato, "ATTIVO");
  assert.equal(piano.livelloDifficolta, 3);
  assert.equal(piano.numeroEsercizi, 10);
  assert.ok(!Number.isNaN(Date.parse(piano.dataUltimaRevisione)), "Data di ultima revisione mancante");

  const salvati = await pianiDi(P01);
  assert.equal(salvati.length, 1, "Deve esistere un solo piano per P01");
  assert.equal(salvati[0]._id.toString(), prima._id.toString());
  assert.equal(salvati[0].stato, "ATTIVO");
  assert.equal(salvati[0].livelloDifficolta, 3);
  assert.equal(salvati[0].numeroEsercizi, 10);
  assert.ok(salvati[0].dataUltimaRevisione instanceof Date);
});
