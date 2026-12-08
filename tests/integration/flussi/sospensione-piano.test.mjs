import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { usaAmbienteIntegrazione } from "../../helpers/ambiente.mjs";
import {
  UTENTI_SEED,
  accedi,
  accediConEmail,
} from "../../helpers/sessione.mjs";

// #139, flusso Sospensione (C08_TP §6.2, integrazione tra sottosistemi):
// RF_AD_8 → RF_MD_1 → RF_MD_5 → il paziente non avvia la sessione → RF_MD_6 → la avvia.
// Solo API dopo il seed, un passo per test, in ordine sullo stesso database.

// Paziente libero del seed (Concetta Farina): nessun medico, nutrizionista o tutore.
const PAZIENTE = {
  id: "66500000000000000000003b",
  email: "paziente32@mindcompanion.test",
};
const { MEDICO } = UTENTI_SEED;

const percorsoPiano = `/api/doctor/patients/${PAZIENTE.id}/stimulation-plan`;
const oid = (id) => new mongoose.Types.ObjectId(id);

let medico;
let paziente;

const ambiente = usaAmbienteIntegrazione({
  nome: "flusso_sospensione_piano",
  async prepara({ baseUrl }) {
    const admin = await accedi(baseUrl, "AMMINISTRATORE");
    const associazione = await admin.post("/api/admin/associazioni", {
      pazienteId: PAZIENTE.id,
      utenteId: MEDICO.id,
      ruolo: "MEDICO",
    });
    assert.equal(associazione.status, 201, "Associazione del medico (RF_AD_8)");
    medico = await accedi(baseUrl, "MEDICO");
    paziente = await accediConEmail(baseUrl, PAZIENTE.email);
  },
});

const pianoSalvato = () =>
  ambiente.db
    .collection("pianiStimolazione")
    .findOne({ paziente: oid(PAZIENTE.id) });
const contaSessioni = () =>
  ambiente.db
    .collection("sessioniStimolazione")
    .countDocuments({ paziente: oid(PAZIENTE.id) });

test("Passo 1 – RF_MD_1: il medico associato crea il piano di stimolazione Attivo", async () => {
  const risposta = await medico.post(percorsoPiano, {
    livelloDifficolta: 1,
    numeroEsercizi: 5,
  });
  assert.equal(risposta.status, 201);
  assert.equal((await pianoSalvato()).stato, "ATTIVO");
});

test("Passo 2 – RF_MD_5: il medico sospende il piano e il paziente non può avviare la sessione", async () => {
  const sospensione = await medico.post(`${percorsoPiano}/suspend`);
  assert.equal(sospensione.status, 200);
  assert.equal((await sospensione.json()).piano.stato, "SOSPESO");
  assert.equal((await pianoSalvato()).stato, "SOSPESO");

  const avvio = await paziente.post("/api/patient/sessions");
  assert.equal(avvio.status, 409);
  assert.equal(
    (await avvio.json()).errore,
    "Il tuo piano di stimolazione è al momento sospeso.",
  );
  assert.equal(await contaSessioni(), 0);
});

test("Passo 3 – RF_MD_6: il medico riattiva il piano e il paziente avvia la sessione", async () => {
  const riattivazione = await medico.post(`${percorsoPiano}/reactivate`);
  assert.equal(riattivazione.status, 200);
  assert.equal((await riattivazione.json()).piano.stato, "ATTIVO");
  assert.equal((await pianoSalvato()).stato, "ATTIVO");

  const avvio = await paziente.post("/api/patient/sessions");
  assert.equal(avvio.status, 201);
  const { sessioneId, totale } = await avvio.json();
  assert.equal(totale, 5);

  const sessione = await ambiente.db
    .collection("sessioniStimolazione")
    .findOne({ _id: oid(sessioneId) });
  assert.ok(sessione, "La sessione avviata deve essere salvata su MongoDB");
  assert.equal(String(sessione.paziente), PAZIENTE.id);
  assert.equal(await contaSessioni(), 1);
});
