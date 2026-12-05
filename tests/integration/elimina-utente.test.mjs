import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { usaAmbienteIntegrazione } from "../helpers/ambiente.mjs";
import { UTENTI_SEED, accedi } from "../helpers/sessione.mjs";

// Dati fittizi definiti nel seed condiviso (src/db/setup/seed/utenti.json).
const ID_PAZIENTE_SEED = UTENTI_SEED.PAZIENTE.id;
const EMAIL_PAZIENTE_SEED = UTENTI_SEED.PAZIENTE.email;
const EMAIL_ALTRO_PAZIENTE_SEED = "paziente2@mindcompanion.test";

const ambiente = usaAmbienteIntegrazione({ nome: "rf_ad_3" });

// Regressione Issue #22 (RF_AD_3): l'eliminazione di un paziente non deve lasciare
// piani di stimolazione, sessioni di stimolazione, piani alimentari o sessioni di accesso orfani.
test(
  "DELETE /api/admin/users/:id rimuove il paziente e non lascia piani di stimolazione orfani (RF_AD_3)",
  { timeout: 60_000 },
  async () => {
    const { db, baseUrl } = ambiente;
    const pazienteId = new mongoose.Types.ObjectId(ID_PAZIENTE_SEED);

    // Crea una sessione attiva per il paziente e autentica l'amministratore.
    await accedi(baseUrl, "PAZIENTE");
    const admin = await accedi(baseUrl, "AMMINISTRATORE");

    // Precondizioni: utente, piano di stimolazione, piano alimentare, 8 sessioni del seed presenti prima del DELETE.
    assert.equal(
      await db.collection("utenti").countDocuments({ _id: pazienteId }),
      1,
    );
    assert.equal(
      await db
        .collection("pianiStimolazione")
        .countDocuments({ paziente: pazienteId }),
      1,
    );
    assert.equal(
      await db
        .collection("pianiAlimentari")
        .countDocuments({ paziente: pazienteId }),
      1,
    );
    assert.equal(
      await db
        .collection("sessioniStimolazione")
        .countDocuments({ paziente: pazienteId }),
      8,
    );
    assert.equal(
      await db
        .collection("sessioniAccesso")
        .countDocuments({ utente: pazienteId }),
      1,
    );

    const rispostaDelete = await admin.delete(
      `/api/admin/users/${ID_PAZIENTE_SEED}`,
    );

    assert.equal(rispostaDelete.status, 200);
    assert.equal(rispostaDelete.headers.get("cache-control"), "no-store");
    assert.deepEqual(await rispostaDelete.json(), { id: ID_PAZIENTE_SEED });

    // Il paziente eliminato non compare più nell'elenco utenti restituito all'amministratore.
    const rispostaElenco = await admin.get("/api/admin/users");
    assert.equal(rispostaElenco.status, 200);
    const { utenti } = await rispostaElenco.json();
    assert.equal(
      utenti.some(
        (utente) =>
          utente.id === ID_PAZIENTE_SEED ||
          utente.email === EMAIL_PAZIENTE_SEED,
      ),
      false,
      "Il paziente eliminato non deve comparire nell'elenco utenti",
    );

    // Nessun riferimento orfano in MongoDB, in particolare nessun piano di stimolazione per il paziente.
    assert.equal(
      await db.collection("utenti").countDocuments({ _id: pazienteId }),
      0,
    );
    assert.equal(
      await db
        .collection("pianiStimolazione")
        .countDocuments({ paziente: pazienteId }),
      0,
      "Nessun piano di stimolazione deve puntare al paziente eliminato",
    );
    assert.equal(
      await db
        .collection("pianiAlimentari")
        .countDocuments({ paziente: pazienteId }),
      0,
    );
    assert.equal(
      await db
        .collection("sessioniStimolazione")
        .countDocuments({ paziente: pazienteId }),
      0,
    );
    assert.equal(
      await db
        .collection("sessioniAccesso")
        .countDocuments({ utente: pazienteId }),
      0,
    );

    // Gli altri utenti del seed restano intatti.
    assert.equal(
      await db
        .collection("utenti")
        .countDocuments({ email: EMAIL_ALTRO_PAZIENTE_SEED }),
      1,
    );
  },
);
