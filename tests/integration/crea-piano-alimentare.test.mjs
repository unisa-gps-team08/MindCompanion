import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { usaAmbienteIntegrazione } from "../helpers/ambiente.mjs";
import { verificaCampoCifrato } from "../helpers/cifratura.mjs";
import {
  UTENTI_SEED,
  accedi,
  accediConEmail,
  creaClient,
} from "../helpers/sessione.mjs";
import { FIXTURE, inserisciDatiDiTest } from "../fixtures/dati-di-test.mjs";

// TC_NT_1.1–1.9 (C08_TP §7.4.1, C08_TCS §2.4.1, UC_NT_1, RF_NT_1): un test per frame.
// Esiti attesi dal Test Plan, dal TCS e dal RAD. I test girano in ordine sullo stesso database:
// TC_NT_1.9 crea il piano alimentare di P01 e per questo è l'ultimo.

const P01 = FIXTURE.PAZIENTE_SENZA_PIANO_ALIMENTARE;
const P02 = FIXTURE.PAZIENTE_CON_PIANO_ALIMENTARE;
const P04 = FIXTURE.PAZIENTE_SENZA_PIANO_STIMOLAZIONE;

const percorsoPiano = (pazienteId) =>
  `/api/nutritionist/patients/${pazienteId}/meal-plan`;
const percorsoScheda = (pazienteId) => `/api/nutritionist/patients/${pazienteId}`;
const oid = (id) => new mongoose.Types.ObjectId(id);

const PIANO_VALIDO = {
  pasti: [
    {
      giorno: "LUNEDI",
      tipo: "COLAZIONE",
      alimenti: ["Yogurt greco bianco test", "Fette biscottate integrali test"],
      porzioni: ["150 g test", "3 fette test"],
    },
    {
      giorno: "LUNEDI",
      tipo: "PRANZO",
      alimenti: ["Pasta integrale alle verdure test"],
      porzioni: ["80 g test"],
    },
    {
      giorno: "MERCOLEDI",
      tipo: "CENA",
      alimenti: ["Salmone al forno test", "Spinaci al vapore test"],
      porzioni: ["140 g test", "150 g test"],
    },
  ],
  raccomandazioniIdriche: "Bere almeno 2 litri di acqua al giorno test.",
  raccomandazioniNutrizionali:
    "Preferire cereali integrali, pesce azzurro e legumi test.",
};

let nutrizionista;
let pazienteP01;
let tutore;

const ambiente = usaAmbienteIntegrazione({
  nome: "tc_nt_1",
  async prepara({ uri, db, baseUrl }) {
    await inserisciDatiDiTest(uri);
    // Pre-condizione C08_TCS §2.4.1: P01 ha un tutore associato per verificare RF_TT_1 in TC_NT_1.9.
    await db.collection("utenti").updateOne(
      { _id: oid(P01.id) },
      { $addToSet: { tutori: oid(UTENTI_SEED.TUTORE.id) } },
    );
    nutrizionista = await accedi(baseUrl, "NUTRIZIONISTA");
    pazienteP01 = await accediConEmail(baseUrl, P01.email);
    tutore = await accedi(baseUrl, "TUTORE");
  },
});

const pianiAlimentari = () => ambiente.db.collection("pianiAlimentari");

function contaPiani(pazienteId) {
  return pianiAlimentari().countDocuments({ paziente: oid(pazienteId) });
}

function verificaPianoDecifrato(piano, idAtteso) {
  assert.equal(piano.id, idAtteso);
  assert.equal(piano.raccomandazioniIdriche, PIANO_VALIDO.raccomandazioniIdriche);
  assert.equal(
    piano.raccomandazioniNutrizionali,
    PIANO_VALIDO.raccomandazioniNutrizionali,
  );
  assert.deepEqual(piano.pasti, PIANO_VALIDO.pasti);
}

test("Controllo accessi – senza sessione 401, ruoli diversi da Nutrizionista 403 e nessun piano creato", async () => {
  const anonimo = creaClient(ambiente.baseUrl);
  assert.equal(
    (await anonimo.post(percorsoPiano(P01.id), PIANO_VALIDO)).status,
    401,
  );

  for (const ruolo of ["AMMINISTRATORE", "MEDICO", "PAZIENTE", "TUTORE"]) {
    const client = await accedi(ambiente.baseUrl, ruolo);
    const risposta = await client.post(percorsoPiano(P01.id), PIANO_VALIDO);
    assert.equal(risposta.status, 403, `Ruolo ${ruolo} non deve poter creare piani`);
  }

  assert.equal(await contaPiani(P01.id), 0);
});

test("TC_NT_1.1 – paziente non associato al nutrizionista: scheda e creazione rifiutate (403), nessun piano creato", async () => {
  const messaggioAtteso =
    "Accesso negato: il paziente non è associato al tuo profilo.";

  const rispostaScheda = await nutrizionista.get(percorsoScheda(P04.id));
  assert.equal(rispostaScheda.status, 403);
  assert.equal((await rispostaScheda.json()).errore, messaggioAtteso);

  const rispostaCreazione = await nutrizionista.post(
    percorsoPiano(P04.id),
    PIANO_VALIDO,
  );
  assert.equal(rispostaCreazione.status, 403);
  assert.equal((await rispostaCreazione.json()).errore, messaggioAtteso);

  assert.equal(await contaPiani(P04.id), 0);
});

test("TC_NT_1.2 – paziente associato con piano già presente: creazione rifiutata (409) e piano invariato", async () => {
  const prima = await pianiAlimentari().findOne({ paziente: oid(P02.id) });
  assert.ok(prima, "Il paziente P02 deve già avere un piano alimentare nelle fixture");

  const risposta = await nutrizionista.post(percorsoPiano(P02.id), PIANO_VALIDO);
  assert.equal(risposta.status, 409);
  assert.equal(
    (await risposta.json()).errore,
    "Il paziente ha già un piano alimentare. Per cambiarlo usa Modifica piano alimentare.",
  );

  const dopo = await pianiAlimentari().findOne({ paziente: oid(P02.id) });
  assert.deepEqual(dopo, prima);
  assert.equal(await contaPiani(P02.id), 1);
});

test(
  "TC_NT_1.3 – annullamento della creazione: dati scartati e nessun piano creato",
  {
    skip: "Flusso UI 7.a1–7.a2 (pulsante Annulla e azzeramento del modulo): non verificabile a livello di integrazione API, coperto nei test di sistema (#140).",
  },
  () => {},
);

test("TC_NT_1.4 – nessun pasto compilato: richiesta rifiutata (400) e nessun piano creato", async () => {
  const risposta = await nutrizionista.post(percorsoPiano(P01.id), {
    pasti: [],
    raccomandazioniIdriche: PIANO_VALIDO.raccomandazioniIdriche,
    raccomandazioniNutrizionali: PIANO_VALIDO.raccomandazioniNutrizionali,
  });

  assert.equal(risposta.status, 400);
  const corpo = await risposta.json();
  assert.equal(
    corpo.campi?.pasti,
    "Inserisci almeno un pasto nel piano alimentare.",
  );
  assert.equal(await contaPiani(P01.id), 0);
});

test("TC_NT_1.5 – Colazione di lunedì con alimento senza porzione o porzione senza alimento: rifiutata (400)", async () => {
  const casiIncompleti = [
    {
      descrizione: "alimento senza porzione",
      alimenti: ["Latte parzialmente scremato"],
      porzioni: [""],
    },
    {
      descrizione: "porzione senza alimento",
      alimenti: [""],
      porzioni: ["200 ml"],
    },
  ];

  for (const caso of casiIncompleti) {
    const risposta = await nutrizionista.post(percorsoPiano(P01.id), {
      pasti: [
        {
          giorno: "LUNEDI",
          tipo: "COLAZIONE",
          alimenti: caso.alimenti,
          porzioni: caso.porzioni,
        },
      ],
    });

    assert.equal(risposta.status, 400, caso.descrizione);
    const corpo = await risposta.json();
    assert.equal(
      corpo.campi?.["pasti.LUNEDI.COLAZIONE"],
      "Compila alimento e porzione in ogni riga.",
      caso.descrizione,
    );
  }

  assert.equal(await contaPiani(P01.id), 0);
});

test("TC_NT_1.6 – alimento o porzione di 201 caratteri: rifiutata (400) e nessun piano creato", async () => {
  const testoOltreLimite = "a".repeat(201);
  const casiOltreLimite = [
    {
      descrizione: "alimento di 201 caratteri",
      alimenti: [testoOltreLimite],
      porzioni: ["100 g"],
    },
    {
      descrizione: "porzione di 201 caratteri",
      alimenti: ["Pane integrale"],
      porzioni: [testoOltreLimite],
    },
  ];

  for (const caso of casiOltreLimite) {
    const risposta = await nutrizionista.post(percorsoPiano(P01.id), {
      pasti: [
        {
          giorno: "LUNEDI",
          tipo: "COLAZIONE",
          alimenti: caso.alimenti,
          porzioni: caso.porzioni,
        },
      ],
    });

    assert.equal(risposta.status, 400, caso.descrizione);
    const corpo = await risposta.json();
    assert.equal(corpo.errore, "Controlla i campi evidenziati.", caso.descrizione);
    assert.equal(
      corpo.campi?.["pasti.LUNEDI.COLAZIONE"],
      "Ogni alimento e porzione può avere al massimo 200 caratteri.",
      caso.descrizione,
    );
  }

  assert.equal(await contaPiani(P01.id), 0);
});

test("TC_NT_1.7 – raccomandazioni idriche o nutrizionali di 2001 caratteri: rifiutata (400) e nessun piano creato", async () => {
  const testoOltreLimite = "r".repeat(2001);

  for (const campo of [
    "raccomandazioniIdriche",
    "raccomandazioniNutrizionali",
  ]) {
    const risposta = await nutrizionista.post(percorsoPiano(P01.id), {
      pasti: PIANO_VALIDO.pasti,
      [campo]: testoOltreLimite,
    });

    assert.equal(risposta.status, 400, campo);
    const corpo = await risposta.json();
    assert.equal(corpo.errore, "Controlla i campi evidenziati.", campo);
    assert.equal(corpo.campi?.[campo], "Scrivi al massimo 2000 caratteri.", campo);
  }

  assert.equal(await contaPiani(P01.id), 0);
});

test(
  "TC_NT_1.8 – connessione interrotta durante la pubblicazione: errore di rete, dati conservati e nessun piano creato",
  {
    skip: "Flusso 9.e1–9.e2 (interruzione di rete lato client con conservazione dei dati nel modulo): non verificabile senza simulare la funzionalità a livello di integrazione API, coperto nei test di sistema (#140).",
  },
  () => {},
);

test("TC_NT_1.9 – pasti di più giorni e raccomandazioni valide: piano creato (201), cifrato e consultabile da paziente e tutore", async () => {
  const primaDellaCreazione = Date.now();
  const risposta = await nutrizionista.post(percorsoPiano(P01.id), PIANO_VALIDO);

  assert.equal(risposta.status, 201);
  const { id } = await risposta.json();
  assert.match(id, /^[a-f0-9]{24}$/i);

  // RNF_FUN_4: verifica persistenza, data di creazione e cifratura AES-256 su MongoDB.
  const grezzo = await pianiAlimentari().findOne({ _id: oid(id) });
  assert.ok(grezzo, "Il piano alimentare creato deve essere salvato su MongoDB");
  assert.equal(String(grezzo.paziente), P01.id);
  assert.ok(grezzo.dataCreazione instanceof Date);
  assert.ok(
    grezzo.dataCreazione.getTime() >= primaDellaCreazione - 5_000,
    "dataCreazione deve essere valorizzata al momento della pubblicazione",
  );
  assert.equal(grezzo.dataUltimaModifica, null);
  assert.equal(grezzo.pasti.length, PIANO_VALIDO.pasti.length);

  verificaCampoCifrato(
    grezzo,
    "pasti.alimenti",
    PIANO_VALIDO.pasti.flatMap((pasto) => pasto.alimenti),
  );
  verificaCampoCifrato(
    grezzo,
    "pasti.porzioni",
    PIANO_VALIDO.pasti.flatMap((pasto) => pasto.porzioni),
  );
  verificaCampoCifrato(
    grezzo,
    "raccomandazioniIdriche",
    PIANO_VALIDO.raccomandazioniIdriche,
  );
  verificaCampoCifrato(
    grezzo,
    "raccomandazioniNutrizionali",
    PIANO_VALIDO.raccomandazioniNutrizionali,
  );

  // Consultabile dal nutrizionista associato (RF_NT_7).
  const rispostaNutrizionista = await nutrizionista.get(percorsoPiano(P01.id));
  assert.equal(rispostaNutrizionista.status, 200);
  assert.equal(rispostaNutrizionista.headers.get("cache-control"), "no-store");
  verificaPianoDecifrato((await rispostaNutrizionista.json()).piano, id);

  // Consultabile dal paziente P01 (RF_PZ_3).
  const rispostaPaziente = await pazienteP01.get("/api/patient/meal-plan");
  assert.equal(rispostaPaziente.status, 200);
  assert.equal(rispostaPaziente.headers.get("cache-control"), "no-store");
  verificaPianoDecifrato((await rispostaPaziente.json()).piano, id);

  // Consultabile dal tutore associato a P01 (RF_TT_1).
  const rispostaTutore = await tutore.get(
    `/api/guardian/patients/${P01.id}/meal-plan`,
  );
  assert.equal(rispostaTutore.status, 200);
  assert.equal(rispostaTutore.headers.get("cache-control"), "no-store");
  verificaPianoDecifrato((await rispostaTutore.json()).piano, id);
});
