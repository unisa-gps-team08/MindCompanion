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

// #139, flusso Associazioni → Nutrizionale (C08_TP §6.2, integrazione tra sottosistemi):
// RF_AD_8 → RF_NT_1 → RF_PZ_3, RF_TT_1 → RF_AD_11. Solo API dopo il seed, un passo per test,
// in ordine sullo stesso database; ogni passo verifica la risposta HTTP e lo stato su MongoDB.

// Paziente libero del seed (Margherita Grasso): nessun medico, nutrizionista o tutore.
const PAZIENTE = {
  id: "665000000000000000000039",
  email: "paziente30@mindcompanion.test",
};
const { NUTRIZIONISTA, TUTORE } = UTENTI_SEED;

const PIANO = {
  pasti: [
    {
      giorno: "MARTEDI",
      tipo: "COLAZIONE",
      alimenti: [
        "Latte parzialmente scremato flusso",
        "Fiocchi d'avena flusso",
      ],
      porzioni: ["200 ml flusso", "40 g flusso"],
    },
    {
      giorno: "GIOVEDI",
      tipo: "CENA",
      alimenti: ["Merluzzo al vapore flusso"],
      porzioni: ["150 g flusso"],
    },
  ],
  raccomandazioniIdriche: "Bere un bicchiere d'acqua ogni due ore flusso.",
  raccomandazioniNutrizionali:
    "Ridurre il sale e preferire le verdure di stagione flusso.",
};

const percorsoPianoNutrizionista = `/api/nutritionist/patients/${PAZIENTE.id}/meal-plan`;
const oid = (id) => new mongoose.Types.ObjectId(id);

let admin;
let nutrizionista;
let tutore;
let paziente;
let idPiano;

const ambiente = usaAmbienteIntegrazione({
  nome: "flusso_associazioni_nutrizionale",
  async prepara({ baseUrl }) {
    admin = await accedi(baseUrl, "AMMINISTRATORE");
    nutrizionista = await accedi(baseUrl, "NUTRIZIONISTA");
    tutore = await accedi(baseUrl, "TUTORE");
    paziente = await accediConEmail(baseUrl, PAZIENTE.email);
  },
});

const leggiPaziente = () =>
  ambiente.db.collection("utenti").findOne({ _id: oid(PAZIENTE.id) });

function verificaPiano(piano) {
  assert.equal(piano.id, idPiano);
  assert.deepEqual(piano.pasti, PIANO.pasti);
  assert.equal(piano.raccomandazioniIdriche, PIANO.raccomandazioniIdriche);
  assert.equal(
    piano.raccomandazioniNutrizionali,
    PIANO.raccomandazioniNutrizionali,
  );
}

test("Passo 1 – RF_AD_8: l'amministratore associa nutrizionista e tutore al paziente libero", async () => {
  const prima = await leggiPaziente();
  assert.equal(prima.nutrizionista, null);
  assert.deepEqual(prima.tutori, []);

  for (const [utente, ruolo] of [
    [NUTRIZIONISTA, "NUTRIZIONISTA"],
    [TUTORE, "TUTORE"],
  ]) {
    const risposta = await admin.post("/api/admin/associazioni", {
      pazienteId: PAZIENTE.id,
      utenteId: utente.id,
      ruolo,
    });
    assert.equal(risposta.status, 201, `Associazione ${ruolo}`);
  }

  const dopo = await leggiPaziente();
  assert.equal(String(dopo.nutrizionista), NUTRIZIONISTA.id);
  assert.deepEqual(dopo.tutori.map(String), [TUTORE.id]);
  assert.equal(dopo.medico, null);
});

test("Passo 2 – RF_NT_1: il nutrizionista associato crea il piano alimentare, salvato cifrato", async () => {
  const risposta = await nutrizionista.post(percorsoPianoNutrizionista, PIANO);
  assert.equal(risposta.status, 201);
  idPiano = (await risposta.json()).id;
  assert.match(idPiano, /^[a-f0-9]{24}$/i);

  const grezzo = await ambiente.db
    .collection("pianiAlimentari")
    .findOne({ _id: oid(idPiano) });
  assert.ok(grezzo, "Il piano deve essere salvato su MongoDB");
  assert.equal(String(grezzo.paziente), PAZIENTE.id);
  verificaCampoCifrato(
    grezzo,
    "pasti.alimenti",
    PIANO.pasti.flatMap((pasto) => pasto.alimenti),
  );
  verificaCampoCifrato(
    grezzo,
    "pasti.porzioni",
    PIANO.pasti.flatMap((pasto) => pasto.porzioni),
  );
  verificaCampoCifrato(
    grezzo,
    "raccomandazioniIdriche",
    PIANO.raccomandazioniIdriche,
  );
  verificaCampoCifrato(
    grezzo,
    "raccomandazioniNutrizionali",
    PIANO.raccomandazioniNutrizionali,
  );
});

test("Passo 3 – RF_PZ_3 e RF_TT_1: paziente e tutore leggono il piano decifrato", async () => {
  const rispostaPaziente = await paziente.get("/api/patient/meal-plan");
  assert.equal(rispostaPaziente.status, 200);
  verificaPiano((await rispostaPaziente.json()).piano);

  const rispostaTutore = await tutore.get(
    `/api/guardian/patients/${PAZIENTE.id}/meal-plan`,
  );
  assert.equal(rispostaTutore.status, 200);
  verificaPiano((await rispostaTutore.json()).piano);
});

test("Passo 4 – RF_AD_11: rimossa l'associazione, il nutrizionista riceve 403 e il piano resta", async () => {
  const risposta = await admin.delete(
    `/api/admin/associations/${PAZIENTE.id}?ruoloFigura=NUTRIZIONISTA`,
  );
  assert.equal(risposta.status, 200);

  const dopo = await leggiPaziente();
  assert.equal(dopo.nutrizionista, null);
  assert.deepEqual(dopo.tutori.map(String), [TUTORE.id]);

  assert.equal(
    (await nutrizionista.get(percorsoPianoNutrizionista)).status,
    403,
  );
  assert.equal(
    (await nutrizionista.get(`/api/nutritionist/patients/${PAZIENTE.id}`))
      .status,
    403,
  );

  // RF_AD_11 toglie solo il legame: il piano alimentare resta e il paziente lo legge ancora.
  assert.equal(
    await ambiente.db
      .collection("pianiAlimentari")
      .countDocuments({ paziente: oid(PAZIENTE.id) }),
    1,
  );
  assert.equal((await paziente.get("/api/patient/meal-plan")).status, 200);
});
