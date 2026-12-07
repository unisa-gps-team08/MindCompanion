import assert from "node:assert/strict";
import { describe, test } from "node:test";
import mongoose from "mongoose";
import { usaAmbienteIntegrazione } from "../helpers/ambiente.mjs";
import { UTENTI_SEED, accedi, creaClient } from "../helpers/sessione.mjs";
import { FIXTURE, inserisciDatiDiTest } from "../fixtures/dati-di-test.mjs";

// TC_AD_8.1–8.13 (C08_TP §7.1.1, C08_TCS §2.1.1, UC_AD_1, RF_AD_8, RF_AD_7, RNF_FUN_3):
// un test per frame con esiti attesi dall'oracolo del Test Plan, del TCS e del RAD.
// Gli esiti solo UI di TC_AD_8.8 (pulsante "Associa" disabilitato) e TC_AD_8.10 (messaggio
// informativo e campi disabilitati) sono registrati con skip esplicito e verificati nei test di
// sistema (#140); qui si verificano i corrispondenti contratti API e l'integrità su MongoDB.

const PERCORSO = "/api/admin/associazioni";
const { MEDICO: M01, NUTRIZIONISTA: N01, TUTORE: T01 } = UTENTI_SEED;
const M02 = FIXTURE.SECONDO_MEDICO;
const N02 = FIXTURE.SECONDO_NUTRIZIONISTA;
const T02 = FIXTURE.SECONDO_TUTORE;
// Paziente P01: Maria Ferrari del seed, senza associazioni iniziali.
const P01_ID = "665000000000000000000006";
const P99_ID = "665000000000000000000999";

const CAMPI_ANAGRAFICI = ["id", "nome", "cognome", "email", "codiceFiscale", "dataNascita"];
const CAMPI_ASSOCIAZIONI = [
  "medico",
  "medicoNome",
  "nutrizionista",
  "nutrizionistaNome",
  "tutori",
  "tutoriNomi",
];
const RUOLI_NON_AMMINISTRATORE = ["MEDICO", "NUTRIZIONISTA", "TUTORE", "PAZIENTE"];
const MESSAGGIO_ASSOCIAZIONE_CREATA = "Associazione creata correttamente.";
const MESSAGGIO_PAZIENTE_INESISTENTE = "Il paziente selezionato non esiste.";
const MESSAGGIO_INPUT_NON_VALIDO = "Paziente, utente o ruolo non validi.";
const MESSAGGIO_RUOLO_DIVERSO = "L'utente selezionato non appartiene al ruolo richiesto.";

const oid = (id) => new mongoose.Types.ObjectId(id);

let admin;
const ambiente = usaAmbienteIntegrazione({
  nome: "tc_ad_8",
  async prepara({ uri, baseUrl }) {
    await inserisciDatiDiTest(uri);
    admin = await accedi(baseUrl, "AMMINISTRATORE");
  },
});

const utentiCol = () => ambiente.db.collection("utenti");

function associa(pazienteId, utenteId, ruolo) {
  return admin.post(PERCORSO, { pazienteId, utenteId, ruolo });
}

async function impostaAssociazioniP01({
  medico = null,
  nutrizionista = null,
  tutori = [],
} = {}) {
  await utentiCol().updateOne(
    { _id: oid(P01_ID) },
    {
      $set: {
        medico: medico ? oid(medico) : null,
        nutrizionista: nutrizionista ? oid(nutrizionista) : null,
        tutori: tutori.map(oid),
      },
    },
  );
}

async function leggiAssociazioni(pazienteId) {
  const paziente = await utentiCol().findOne({ _id: oid(pazienteId) });
  return {
    medico: paziente?.medico ? String(paziente.medico) : null,
    nutrizionista: paziente?.nutrizionista ? String(paziente.nutrizionista) : null,
    tutori: (paziente?.tutori ?? []).map(String),
  };
}

async function snapshotUtenti(collezione = utentiCol()) {
  return collezione.find({}).sort({ _id: 1 }).toArray();
}

/** Verifica che la GET esponga solo dati anagrafici (RNF_FUN_3), mai passwordHash né dati sanitari. */
async function verificaSoloDatiAnagrafici(ruolo, associazioniAtteseP01) {
  const risposta = await admin.get(`${PERCORSO}?ruolo=${ruolo}`);
  assert.equal(risposta.status, 200);
  assert.equal(risposta.headers.get("cache-control"), "no-store");

  const { pazienti, utenti } = await risposta.json();
  const serializzato = JSON.stringify({ pazienti, utenti });
  assert.equal(serializzato.includes("passwordHash"), false);
  assert.equal(serializzato.includes("livelloTesto"), false);

  for (const voce of pazienti) {
    assert.deepEqual(Object.keys(voce).sort(), [...CAMPI_ANAGRAFICI, "associazioni"].sort());
    assert.deepEqual(Object.keys(voce.associazioni).sort(), [...CAMPI_ASSOCIAZIONI].sort());
  }
  for (const voce of utenti) {
    assert.deepEqual(Object.keys(voce).sort(), [...CAMPI_ANAGRAFICI].sort());
  }

  const p01 = pazienti.find((voce) => voce.id === P01_ID);
  assert.ok(p01, "Il paziente P01 deve comparire nella GET");
  assert.equal(p01.associazioni.medico, associazioniAtteseP01.medico);
  assert.equal(p01.associazioni.nutrizionista, associazioniAtteseP01.nutrizionista);
  assert.deepEqual(p01.associazioni.tutori, associazioniAtteseP01.tutori);
}

test("Controllo accessi – senza sessione 401, con ruolo diverso da Amministratore 403", async () => {
  await impostaAssociazioniP01();
  const prima = await snapshotUtenti();

  const anonimo = creaClient(ambiente.baseUrl);
  assert.equal((await anonimo.get(`${PERCORSO}?ruolo=MEDICO`)).status, 401);
  assert.equal(
    (await anonimo.post(PERCORSO, { pazienteId: P01_ID, utenteId: M01.id, ruolo: "MEDICO" })).status,
    401,
  );

  for (const ruolo of RUOLI_NON_AMMINISTRATORE) {
    const client = await accedi(ambiente.baseUrl, ruolo);
    assert.equal(
      (await client.get(`${PERCORSO}?ruolo=MEDICO`)).status,
      403,
      `GET consentita indebitamente al ruolo ${ruolo}`,
    );
    assert.equal(
      (await client.post(PERCORSO, { pazienteId: P01_ID, utenteId: M01.id, ruolo: "MEDICO" })).status,
      403,
      `POST consentita indebitamente al ruolo ${ruolo}`,
    );
  }

  assert.deepEqual(await snapshotUtenti(), prima);
});

test("Validazione input – JSON non valido, id non valido e ruolo della GET non associabile → 400", async () => {
  await impostaAssociazioniP01();
  const prima = await snapshotUtenti();

  assert.equal((await admin.post(PERCORSO, "{non-json")).status, 400);
  assert.equal((await associa("id-non-valido", M01.id, "MEDICO")).status, 400);
  assert.equal((await associa(P01_ID, "id-non-valido", "MEDICO")).status, 400);
  assert.equal((await admin.get(`${PERCORSO}?ruolo=PAZIENTE`)).status, 400);

  assert.deepEqual(await snapshotUtenti(), prima);
});

test("TC_AD_8.1 – associazione medico su paziente libero → 201, salvata e solo dati anagrafici", async () => {
  await impostaAssociazioniP01();

  const risposta = await associa(P01_ID, M01.id, "MEDICO");
  assert.equal(risposta.status, 201);
  assert.equal((await risposta.json()).messaggio, MESSAGGIO_ASSOCIAZIONE_CREATA);

  const attese = { medico: M01.id, nutrizionista: null, tutori: [] };
  assert.deepEqual(await leggiAssociazioni(P01_ID), attese);
  await verificaSoloDatiAnagrafici("MEDICO", attese);
});

test("TC_AD_8.2 – associazione nutrizionista su paziente libero → 201, salvata e solo dati anagrafici", async () => {
  await impostaAssociazioniP01();

  const risposta = await associa(P01_ID, N01.id, "NUTRIZIONISTA");
  assert.equal(risposta.status, 201);
  assert.equal((await risposta.json()).messaggio, MESSAGGIO_ASSOCIAZIONE_CREATA);

  const attese = { medico: null, nutrizionista: N01.id, tutori: [] };
  assert.deepEqual(await leggiAssociazioni(P01_ID), attese);
  await verificaSoloDatiAnagrafici("NUTRIZIONISTA", attese);
});

test("TC_AD_8.3 – associazione primo tutore su paziente libero → 201, salvata e solo dati anagrafici", async () => {
  await impostaAssociazioniP01();

  const risposta = await associa(P01_ID, T01.id, "TUTORE");
  assert.equal(risposta.status, 201);
  assert.equal((await risposta.json()).messaggio, MESSAGGIO_ASSOCIAZIONE_CREATA);

  const attese = { medico: null, nutrizionista: null, tutori: [T01.id] };
  assert.deepEqual(await leggiAssociazioni(P01_ID), attese);
  await verificaSoloDatiAnagrafici("TUTORE", attese);
});

test("TC_AD_8.4 – associazione secondo tutore su paziente con un tutore → 201 e 2 tutori salvati", async () => {
  await impostaAssociazioniP01({ tutori: [T01.id] });

  const risposta = await associa(P01_ID, T02.id, "TUTORE");
  assert.equal(risposta.status, 201);
  assert.equal((await risposta.json()).messaggio, MESSAGGIO_ASSOCIAZIONE_CREATA);

  const attese = { medico: null, nutrizionista: null, tutori: [T01.id, T02.id] };
  assert.deepEqual(await leggiAssociazioni(P01_ID), attese);
  await verificaSoloDatiAnagrafici("TUTORE", attese);
});

test("TC_AD_8.5 – paziente inesistente (id ben formato non presente nel DB) → 404 e nessuna associazione", async () => {
  await impostaAssociazioniP01();
  const prima = await snapshotUtenti();

  const risposta = await associa(P99_ID, M01.id, "MEDICO");
  assert.equal(risposta.status, 404);
  assert.equal((await risposta.json()).errore, MESSAGGIO_PAZIENTE_INESISTENTE);

  assert.deepEqual(await snapshotUtenti(), prima);
});

test("TC_AD_8.6 – utente con ruolo diverso da Paziente → 404 e nessuna associazione", async () => {
  await impostaAssociazioniP01();
  const prima = await snapshotUtenti();

  for (const nonPazienteId of [M02.id, FIXTURE.UTENTE_NON_PAZIENTE.id]) {
    const risposta = await associa(nonPazienteId, M01.id, "MEDICO");
    assert.equal(risposta.status, 404);
    assert.equal((await risposta.json()).errore, MESSAGGIO_PAZIENTE_INESISTENTE);
  }

  assert.deepEqual(await snapshotUtenti(), prima);
});

test("TC_AD_8.7 – ruolo assente o fuori da {Medico, Nutrizionista, Tutore} → 400 e nessuna associazione", async () => {
  await impostaAssociazioniP01();
  const prima = await snapshotUtenti();

  const senzaRuolo = await admin.post(PERCORSO, { pazienteId: P01_ID, utenteId: M01.id });
  assert.equal(senzaRuolo.status, 400);
  assert.equal((await senzaRuolo.json()).errore, MESSAGGIO_INPUT_NON_VALIDO);

  for (const ruolo of ["", "AMMINISTRATORE", "PAZIENTE", "INFERMIERE"]) {
    const risposta = await associa(P01_ID, M01.id, ruolo);
    assert.equal(risposta.status, 400, `ruolo ${ruolo}`);
    assert.equal((await risposta.json()).errore, MESSAGGIO_INPUT_NON_VALIDO);
  }

  assert.deepEqual(await snapshotUtenti(), prima);
});

test("TC_AD_8.8 – nessun utente selezionato → 400 lato API e nessuna associazione", async () => {
  await impostaAssociazioniP01();
  const prima = await snapshotUtenti();

  const conUtenteVuoto = await associa(P01_ID, "", "MEDICO");
  assert.equal(conUtenteVuoto.status, 400);
  assert.equal((await conUtenteVuoto.json()).errore, MESSAGGIO_INPUT_NON_VALIDO);

  const senzaUtente = await admin.post(PERCORSO, { pazienteId: P01_ID, ruolo: "MEDICO" });
  assert.equal(senzaUtente.status, 400);
  assert.equal((await senzaUtente.json()).errore, MESSAGGIO_INPUT_NON_VALIDO);

  assert.deepEqual(await snapshotUtenti(), prima);
});

test(
  'TC_AD_8.8 – pulsante "Associa" disabilitato senza utente selezionato (UI)',
  {
    skip: 'Lo stato disabilitato del pulsante "Associa" (UC_AD_1 passo 8) si verifica solo nell\'interfaccia: la parte UI del frame è coperta dai test di sistema (#140), qui andrebbe simulata.',
  },
  () => {},
);

test("TC_AD_8.9 – utente con ruolo diverso da quello selezionato → 400 e nessuna associazione", async () => {
  await impostaAssociazioniP01();
  const prima = await snapshotUtenti();

  const combinazioniErrate = [
    { utenteId: N01.id, ruolo: "MEDICO" },
    { utenteId: T01.id, ruolo: "MEDICO" },
    { utenteId: M01.id, ruolo: "NUTRIZIONISTA" },
    { utenteId: N01.id, ruolo: "TUTORE" },
  ];

  for (const caso of combinazioniErrate) {
    const risposta = await associa(P01_ID, caso.utenteId, caso.ruolo);
    assert.equal(risposta.status, 400, `${caso.utenteId} associato come ${caso.ruolo}`);
    assert.equal((await risposta.json()).errore, MESSAGGIO_RUOLO_DIVERSO);
  }

  assert.deepEqual(await snapshotUtenti(), prima);
});

describe("TC_AD_8.10 – ambiente isolato senza nutrizionisti", () => {
  let adminSenzaNutrizionisti;
  const ambienteSenzaNutrizionisti = usaAmbienteIntegrazione({
    nome: "tc_ad_8_senza_nutrizionisti",
    async prepara({ db, baseUrl }) {
      const utenti = db.collection("utenti");
      await utenti.deleteMany({ ruolo: "NUTRIZIONISTA" });
      await utenti.updateMany({ ruolo: "PAZIENTE" }, { $set: { nutrizionista: null } });
      adminSenzaNutrizionisti = await accedi(baseUrl, "AMMINISTRATORE");
    },
  });

  test("TC_AD_8.10 – nessun nutrizionista registrato → utenti vuoti dalla GET e nessuna associazione", async () => {
    const utenti = ambienteSenzaNutrizionisti.db.collection("utenti");
    assert.equal(await utenti.countDocuments({ ruolo: "NUTRIZIONISTA" }), 0);
    const prima = await snapshotUtenti(utenti);

    const risposta = await adminSenzaNutrizionisti.get(`${PERCORSO}?ruolo=NUTRIZIONISTA`);
    assert.equal(risposta.status, 200);
    assert.equal(risposta.headers.get("cache-control"), "no-store");

    const corpo = await risposta.json();
    assert.deepEqual(corpo.utenti, []);
    assert.equal(JSON.stringify(corpo).includes("passwordHash"), false);

    const p01 = corpo.pazienti.find((voce) => voce.id === P01_ID);
    assert.ok(p01, "Il paziente P01 deve comparire nella GET");
    assert.equal(p01.associazioni.nutrizionista, null);

    assert.deepEqual(await snapshotUtenti(utenti), prima);
  });
});

test(
  'TC_AD_8.10 – messaggio "Nessun utente registrato con ruolo nutrizionista." e campi disabilitati (UI)',
  {
    skip: 'Il messaggio informativo "Nessun utente registrato con ruolo nutrizionista." (UC_AD_1 flusso 6.a1), il campo "Utente da associare" e il pulsante "Associa" disabilitati si verificano solo nell\'interfaccia: la parte UI del frame è coperta dai test di sistema (#140), qui andrebbe simulata.',
  },
  () => {},
);

test("TC_AD_8.11 – tutore già associato al paziente → 409 e MongoDB invariato", async () => {
  await impostaAssociazioniP01({ tutori: [T01.id] });
  const prima = await snapshotUtenti();

  const risposta = await associa(P01_ID, T01.id, "TUTORE");
  assert.equal(risposta.status, 409);
  assert.equal((await risposta.json()).errore, "Questo tutore è già associato al paziente.");

  assert.deepEqual(await snapshotUtenti(), prima);
});

test("TC_AD_8.12 – secondo medico su paziente già associato a un medico → 409, medico invariato", async () => {
  await impostaAssociazioniP01({ medico: M01.id });
  const prima = await snapshotUtenti();

  const risposta = await associa(P01_ID, M02.id, "MEDICO");
  assert.equal(risposta.status, 409);
  assert.equal(
    (await risposta.json()).errore,
    "Il paziente ha già un medico associato. Rimuovi o sostituisci l'associazione esistente.",
  );

  assert.equal((await leggiAssociazioni(P01_ID)).medico, M01.id);
  assert.deepEqual(await snapshotUtenti(), prima);
});

test("TC_AD_8.13 – secondo nutrizionista su paziente già associato a un nutrizionista → 409, nutrizionista invariato", async () => {
  await impostaAssociazioniP01({ nutrizionista: N01.id });
  const prima = await snapshotUtenti();

  const risposta = await associa(P01_ID, N02.id, "NUTRIZIONISTA");
  assert.equal(risposta.status, 409);
  assert.equal(
    (await risposta.json()).errore,
    "Il paziente ha già un nutrizionista associato. Rimuovi o sostituisci l'associazione esistente.",
  );

  assert.equal((await leggiAssociazioni(P01_ID)).nutrizionista, N01.id);
  assert.deepEqual(await snapshotUtenti(), prima);
});

test("Associazione duplicata medico/nutrizionista – stesso utente già associato → 409 (regressione #131)", async () => {
  await impostaAssociazioniP01({ medico: M01.id, nutrizionista: N01.id });
  const prima = await snapshotUtenti();

  const dupMedico = await associa(P01_ID, M01.id, "MEDICO");
  assert.equal(dupMedico.status, 409);
  assert.equal((await dupMedico.json()).errore, "Questo medico è già associato al paziente.");

  const dupNutrizionista = await associa(P01_ID, N01.id, "NUTRIZIONISTA");
  assert.equal(dupNutrizionista.status, 409);
  assert.equal(
    (await dupNutrizionista.json()).errore,
    "Questo nutrizionista è già associato al paziente.",
  );

  assert.deepEqual(await snapshotUtenti(), prima);
});
