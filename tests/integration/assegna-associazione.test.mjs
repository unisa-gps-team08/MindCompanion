import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { usaAmbienteIntegrazione } from "../helpers/ambiente.mjs";
import { UTENTI_SEED, accedi, creaClient } from "../helpers/sessione.mjs";
import { FIXTURE, inserisciDatiDiTest } from "../fixtures/dati-di-test.mjs";

// TC_AD_8.1–8.7 (C08_TP §7.1.1, RF_AD_8 AssegnaAssociazioniUtente): un test per frame.
// Esiti attesi dal Test Plan e dal RAD (UC_AD_1). I test girano in ordine sullo stesso database:
// TC_AD_8.7 modifica il paziente libero e per questo è l'ultimo.

const PERCORSO = "/api/admin/associazioni";
const { MEDICO, NUTRIZIONISTA, TUTORE, PAZIENTE } = UTENTI_SEED;
// Paziente del seed senza medico, nutrizionista né tutori.
const ID_PAZIENTE_LIBERO = "665000000000000000000006";
const ID_PAZIENTE_INESISTENTE = "665000000000000000000999";
const CAMPI_ANAGRAFICI = ["id", "nome", "cognome", "email", "codiceFiscale", "dataNascita"];

let admin;
const ambiente = usaAmbienteIntegrazione({
  nome: "rf_ad_8",
  async prepara({ uri, baseUrl }) {
    await inserisciDatiDiTest(uri);
    admin = await accedi(baseUrl, "AMMINISTRATORE");
  },
});

function associa(pazienteId, utenteId, ruolo) {
  return admin.post(PERCORSO, { pazienteId, utenteId, ruolo });
}

async function leggiAssociazioni(pazienteId) {
  const paziente = await ambiente.db
    .collection("utenti")
    .findOne({ _id: new mongoose.Types.ObjectId(pazienteId) });
  return {
    medico: paziente?.medico ? String(paziente.medico) : null,
    nutrizionista: paziente?.nutrizionista ? String(paziente.nutrizionista) : null,
    tutori: (paziente?.tutori ?? []).map(String),
  };
}

test("Controllo accessi – senza sessione 401, con ruolo diverso da Amministratore 403", async () => {
  const anonimo = creaClient(ambiente.baseUrl);
  assert.equal((await anonimo.get(`${PERCORSO}?ruolo=MEDICO`)).status, 401);
  assert.equal(
    (await anonimo.post(PERCORSO, { pazienteId: ID_PAZIENTE_LIBERO, utenteId: MEDICO.id, ruolo: "MEDICO" })).status,
    401,
  );

  const medico = await accedi(ambiente.baseUrl, "MEDICO");
  assert.equal((await medico.get(`${PERCORSO}?ruolo=MEDICO`)).status, 403);
  assert.equal(
    (await medico.post(PERCORSO, { pazienteId: ID_PAZIENTE_LIBERO, utenteId: MEDICO.id, ruolo: "MEDICO" })).status,
    403,
  );
  assert.deepEqual(await leggiAssociazioni(ID_PAZIENTE_LIBERO), { medico: null, nutrizionista: null, tutori: [] });
});

// Casi del test precedente non legati a un frame: restano per non ridurre la copertura.
test("Validazione input – JSON non valido, id non valido e ruolo della GET non associabile → 400", async () => {
  assert.equal((await admin.post(PERCORSO, "{non-json")).status, 400);
  assert.equal((await associa("id-non-valido", MEDICO.id, "MEDICO")).status, 400);
  assert.equal((await admin.get(`${PERCORSO}?ruolo=PAZIENTE`)).status, 400);
});

test("TC_AD_8.1 – paziente inesistente o utente che non è un paziente: errore e nessuna modifica", async () => {
  assert.equal((await associa(ID_PAZIENTE_INESISTENTE, MEDICO.id, "MEDICO")).status, 404);

  const nonPaziente = FIXTURE.UTENTE_NON_PAZIENTE.id;
  const prima = await ambiente.db.collection("utenti").findOne({ _id: new mongoose.Types.ObjectId(nonPaziente) });
  const risposta = await associa(nonPaziente, MEDICO.id, "MEDICO");
  assert.ok(risposta.status >= 400 && risposta.status < 500, `Atteso un errore, ricevuto ${risposta.status}`);
  const dopo = await ambiente.db.collection("utenti").findOne({ _id: new mongoose.Types.ObjectId(nonPaziente) });
  assert.deepEqual(dopo, prima);
});

test("TC_AD_8.2 – ruolo assente o fuori da {Medico, Nutrizionista, Tutore} → 400", async () => {
  assert.equal((await admin.post(PERCORSO, { pazienteId: ID_PAZIENTE_LIBERO, utenteId: MEDICO.id })).status, 400);
  for (const ruolo of ["AMMINISTRATORE", "PAZIENTE", "INFERMIERE"]) {
    assert.equal((await associa(ID_PAZIENTE_LIBERO, MEDICO.id, ruolo)).status, 400, `ruolo ${ruolo}`);
  }
  assert.deepEqual(await leggiAssociazioni(ID_PAZIENTE_LIBERO), { medico: null, nutrizionista: null, tutori: [] });
});

test("TC_AD_8.3 – utente con ruolo diverso da quello selezionato → 400", async () => {
  assert.equal((await associa(ID_PAZIENTE_LIBERO, TUTORE.id, "MEDICO")).status, 400);
  assert.equal((await associa(ID_PAZIENTE_LIBERO, MEDICO.id, "NUTRIZIONISTA")).status, 400);
  assert.equal((await associa(ID_PAZIENTE_LIBERO, NUTRIZIONISTA.id, "TUTORE")).status, 400);
  assert.deepEqual(await leggiAssociazioni(ID_PAZIENTE_LIBERO), { medico: null, nutrizionista: null, tutori: [] });
});

test("TC_AD_8.4 – associazione già presente, anche per un tutore → 409", async () => {
  const prima = await leggiAssociazioni(PAZIENTE.id);
  assert.equal((await associa(PAZIENTE.id, MEDICO.id, "MEDICO")).status, 409);
  assert.equal((await associa(PAZIENTE.id, NUTRIZIONISTA.id, "NUTRIZIONISTA")).status, 409);
  assert.equal((await associa(PAZIENTE.id, TUTORE.id, "TUTORE")).status, 409);
  assert.deepEqual(await leggiAssociazioni(PAZIENTE.id), prima);
});

test("TC_AD_8.5 – secondo medico su paziente che ne ha già uno → 409, medico invariato", async () => {
  assert.equal((await associa(PAZIENTE.id, FIXTURE.SECONDO_MEDICO.id, "MEDICO")).status, 409);
  assert.equal((await leggiAssociazioni(PAZIENTE.id)).medico, MEDICO.id);
});

test("TC_AD_8.6 – secondo nutrizionista → 409, nutrizionista invariato", async () => {
  assert.equal((await associa(PAZIENTE.id, FIXTURE.SECONDO_NUTRIZIONISTA.id, "NUTRIZIONISTA")).status, 409);
  assert.equal((await leggiAssociazioni(PAZIENTE.id)).nutrizionista, NUTRIZIONISTA.id);
});

test("TC_AD_8.7 – medico, nutrizionista e più tutori su paziente libero → 201 e dati salvati", async () => {
  assert.equal((await associa(ID_PAZIENTE_LIBERO, MEDICO.id, "MEDICO")).status, 201);
  assert.equal((await associa(ID_PAZIENTE_LIBERO, NUTRIZIONISTA.id, "NUTRIZIONISTA")).status, 201);
  assert.equal((await associa(ID_PAZIENTE_LIBERO, TUTORE.id, "TUTORE")).status, 201);
  assert.equal((await associa(ID_PAZIENTE_LIBERO, FIXTURE.SECONDO_TUTORE.id, "TUTORE")).status, 201);

  const attese = {
    medico: MEDICO.id,
    nutrizionista: NUTRIZIONISTA.id,
    tutori: [TUTORE.id, FIXTURE.SECONDO_TUTORE.id],
  };
  assert.deepEqual(await leggiAssociazioni(ID_PAZIENTE_LIBERO), attese);

  // La GET espone solo dati anagrafici e associazioni, mai passwordHash (RNF_FUN_3).
  const risposta = await admin.get(`${PERCORSO}?ruolo=TUTORE`);
  assert.equal(risposta.status, 200);
  assert.equal(risposta.headers.get("cache-control"), "no-store");
  const { pazienti, utenti } = await risposta.json();
  assert.equal(JSON.stringify({ pazienti, utenti }).includes("passwordHash"), false);

  const paziente = pazienti.find((voce) => voce.id === ID_PAZIENTE_LIBERO);
  assert.ok(paziente, "Il paziente associato deve comparire nella GET");
  assert.equal(paziente.associazioni.medico, attese.medico);
  assert.equal(paziente.associazioni.nutrizionista, attese.nutrizionista);
  assert.deepEqual(paziente.associazioni.tutori, attese.tutori);

  for (const voce of pazienti) {
    assert.deepEqual(Object.keys(voce).sort(), [...CAMPI_ANAGRAFICI, "associazioni"].sort());
  }
  for (const voce of utenti) {
    assert.deepEqual(Object.keys(voce).sort(), [...CAMPI_ANAGRAFICI].sort());
  }
});
