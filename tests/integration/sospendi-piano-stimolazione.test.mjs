import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { randomBytes, scryptSync } from "node:crypto";
import { once } from "node:events";
import { setTimeout } from "node:timers/promises";
import { test } from "node:test";
import { promisify } from "node:util";
import mongoose from "mongoose";

const execFileAsync = promisify(execFile);

// Dati fittizi definiti nel seed condiviso (src/db/setup/seed/).
const ID_MEDICO_SEED = "665000000000000000000002";
const ID_SECONDO_MEDICO = "665000000000000000000095";
const ID_PAZIENTE_CON_PIANO = "665000000000000000000005";
const ID_PAZIENTE_SENZA_PIANO = "665000000000000000000006";
const ID_PAZIENTE_INESISTENTE = "665000000000000000000999";

const EMAIL_ADMIN_SEED = "admin@mindcompanion.test";
const EMAIL_MEDICO_SEED = "medico@mindcompanion.test";
const EMAIL_TUTORE_SEED = "tutore@mindcompanion.test";
const EMAIL_PAZIENTE_SEED = "paziente@mindcompanion.test";
const EMAIL_NUTRIZIONISTA_SEED = "nutrizionista@mindcompanion.test";
const PASSWORD_SEED = "mindcompanion";
const CHIAVE_CIFRATURA_TEST = scryptSync(
  "mindcompanion-solo-sviluppo",
  "mindcompanion",
  32,
).toString("base64");

function creaUriDatabaseIsolato(uriBase) {
  const url = new URL(uriBase);
  url.pathname = `/mindcompanion_test_rf_md_5_${randomBytes(4).toString("hex")}`;
  return url.toString();
}

function estraiCookieSessione(response) {
  const cookies = response.headers.getSetCookie();
  const cookieSessione = cookies.find((valore) =>
    valore.startsWith("sessione="),
  );
  assert.ok(
    cookieSessione,
    "La risposta di login non contiene il cookie di sessione",
  );
  return cookieSessione.split(";")[0];
}

async function attendiServerPronto(baseUrl, server) {
  const deadline = Date.now() + 30_000;
  let ultimoErrore;

  while (Date.now() < deadline) {
    assert.equal(
      server.exitCode,
      null,
      "Next.js si è arrestato prima di diventare pronto",
    );
    try {
      const response = await fetch(`${baseUrl}/api/health`, {
        signal: AbortSignal.timeout(5_000),
      });
      if (response.status === 200) return;
    } catch (errore) {
      ultimoErrore = errore;
    }
    await setTimeout(500);
  }

  throw new Error("Next.js non ha risposto su /api/health entro il timeout", {
    cause: ultimoErrore,
  });
}

async function effettuaLogin(baseUrl, email) {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: PASSWORD_SEED }),
    signal: AbortSignal.timeout(5_000),
  });
  assert.equal(response.status, 200, `Login fallito per ${email}`);
  return estraiCookieSessione(response);
}

async function sospendiPiano(baseUrl, pazienteId, cookie) {
  const headers = cookie ? { Cookie: cookie } : {};
  return fetch(
    `${baseUrl}/api/doctor/patients/${encodeURIComponent(pazienteId)}/stimulation-plan/suspend`,
    {
      method: "POST",
      headers,
      signal: AbortSignal.timeout(10_000),
    },
  );
}

async function leggiPiano(baseUrl, pazienteId, cookie) {
  return fetch(
    `${baseUrl}/api/doctor/patients/${encodeURIComponent(pazienteId)}/stimulation-plan`,
    {
      headers: { Cookie: cookie },
      signal: AbortSignal.timeout(10_000),
    },
  );
}

// Verifica RF_MD_5 (SospensionePianoStimolazione, SC_MD_4, statechart del piano) e RF_PZ_1:
// RBAC (401/403), 409 se il piano è assente o già sospeso, transizione atomica ATTIVO -> SOSPESO,
// blocco dell'avvio di nuove sessioni lato paziente con statoPiano "SOSPESO".
test(
  "POST /api/doctor/patients/[id]/stimulation-plan/suspend sospende solo piani ATTIVO e blocca le sessioni paziente (RF_MD_5)",
  { timeout: 60_000 },
  async (context) => {
    assert.ok(
      process.env.MONGODB_URI,
      "Imposta MONGODB_URI verso un database di test",
    );

    const uriTest = creaUriDatabaseIsolato(process.env.MONGODB_URI);
    const envTest = {
      ...process.env,
      MONGODB_URI: uriTest,
      CHIAVE_CIFRATURA: CHIAVE_CIFRATURA_TEST,
    };

    await execFileAsync(
      process.execPath,
      ["src/db/setup/applica.mjs", "--reset"],
      { env: envTest },
    );

    const connessione = await mongoose
      .createConnection(uriTest, { serverSelectionTimeoutMS: 10_000 })
      .asPromise();
    context.after(async () => {
      try {
        await connessione.dropDatabase();
      } finally {
        await connessione.close();
      }
    });

    const db = connessione.db;
    const medicoSeed = await db
      .collection("utenti")
      .findOne({ email: EMAIL_MEDICO_SEED });
    assert.ok(
      medicoSeed?.passwordHash,
      "Seed utenti non inizializzato correttamente",
    );

    // Inserisce un secondo medico fittizio non associato ai pazienti del seed.
    await db.collection("utenti").insertOne({
      _id: new mongoose.Types.ObjectId(ID_SECONDO_MEDICO),
      nome: "Paolo",
      cognome: "Rinaldi",
      codiceFiscale: "RNLPLA80D15H703W",
      email: "medico4@mindcompanion.test",
      dataNascita: new Date("1980-04-15T00:00:00Z"),
      ruolo: "MEDICO",
      codiceMedico: "MED-0004",
      specializzazione: "Neurologia",
      passwordHash: medicoSeed.passwordHash,
    });

    const port = process.env.SOSPENDI_PIANO_TEST_PORT ?? "3916";
    const baseUrl = `http://127.0.0.1:${port}`;
    const server = spawn(
      process.execPath,
      [
        "node_modules/next/dist/bin/next",
        "start",
        "--hostname",
        "127.0.0.1",
        "--port",
        port,
      ],
      { env: envTest, stdio: "inherit" },
    );
    const serverClosed = once(server, "close");
    context.after(async () => {
      server.kill();
      await serverClosed;
    });

    await attendiServerPronto(baseUrl, server);

    const cookieMedico = await effettuaLogin(baseUrl, EMAIL_MEDICO_SEED);
    const cookieSecondoMedico = await effettuaLogin(
      baseUrl,
      "medico4@mindcompanion.test",
    );
    const cookieAdmin = await effettuaLogin(baseUrl, EMAIL_ADMIN_SEED);
    const cookieTutore = await effettuaLogin(baseUrl, EMAIL_TUTORE_SEED);
    const cookiePaziente = await effettuaLogin(baseUrl, EMAIL_PAZIENTE_SEED);
    const cookieNutrizionista = await effettuaLogin(
      baseUrl,
      EMAIL_NUTRIZIONISTA_SEED,
    );

    const pazienteObjectId = new mongoose.Types.ObjectId(ID_PAZIENTE_CON_PIANO);

    // Frame RF_MD_5_TF1 — 401 senza sessione autenticata.
    assert.equal(
      (await sospendiPiano(baseUrl, ID_PAZIENTE_CON_PIANO)).status,
      401,
    );

    // Frame RF_MD_5_TF2 — 403 per ruoli diversi da MEDICO.
    for (const cookieAltroRuolo of [
      cookieAdmin,
      cookieTutore,
      cookiePaziente,
      cookieNutrizionista,
    ]) {
      const risposta = await sospendiPiano(
        baseUrl,
        ID_PAZIENTE_CON_PIANO,
        cookieAltroRuolo,
      );
      assert.equal(risposta.status, 403);
    }

    // Frame RF_MD_5_TF3 — 403 per id non valido, paziente inesistente o non associato.
    for (const idNonConsentito of [
      "id-non-valido",
      ID_PAZIENTE_INESISTENTE,
      ID_PAZIENTE_SENZA_PIANO,
    ]) {
      const risposta = await sospendiPiano(
        baseUrl,
        idNonConsentito,
        cookieMedico,
      );
      assert.equal(risposta.status, 403);
      assert.equal(risposta.headers.get("cache-control"), "no-store");
    }

    // Frame RF_MD_5_TF3 — 403 per un altro medico non associato al paziente.
    assert.equal(
      (await sospendiPiano(baseUrl, ID_PAZIENTE_CON_PIANO, cookieSecondoMedico))
        .status,
      403,
    );

    // Associa il secondo paziente (senza piano) al medico seed per verificare il 409 su piano assente.
    await db
      .collection("utenti")
      .updateOne(
        { _id: new mongoose.Types.ObjectId(ID_PAZIENTE_SENZA_PIANO) },
        { $set: { medico: new mongoose.Types.ObjectId(ID_MEDICO_SEED) } },
      );

    // Frame RF_MD_5_TF4 — 409 se il paziente associato non ha un piano attivo (piano assente).
    const rispostaPianoAssente = await sospendiPiano(
      baseUrl,
      ID_PAZIENTE_SENZA_PIANO,
      cookieMedico,
    );
    assert.equal(rispostaPianoAssente.status, 409);
    assert.equal(rispostaPianoAssente.headers.get("cache-control"), "no-store");
    assert.ok((await rispostaPianoAssente.json()).errore);

    // Precondizione: il paziente del seed ha un piano ATTIVO.
    const pianoPrima = await db
      .collection("pianiStimolazione")
      .findOne({ paziente: pazienteObjectId });
    assert.equal(pianoPrima?.stato, "ATTIVO");
    const sessioniPrima = await db
      .collection("sessioniStimolazione")
      .countDocuments({ paziente: pazienteObjectId });

    // Frame RF_MD_5_TF5 — Sospensione piano ATTIVO (statechart ATTIVO -> SOSPESO).
    const rispostaSospendi = await sospendiPiano(
      baseUrl,
      ID_PAZIENTE_CON_PIANO,
      cookieMedico,
    );
    assert.equal(rispostaSospendi.status, 200);
    assert.equal(rispostaSospendi.headers.get("cache-control"), "no-store");
    const corpoSospendi = await rispostaSospendi.json();
    assert.equal(corpoSospendi.piano?.stato, "SOSPESO");
    assert.equal(corpoSospendi.piano?.pazienteId, ID_PAZIENTE_CON_PIANO);
    assert.equal(
      corpoSospendi.piano?.livelloDifficolta,
      pianoPrima.livelloDifficolta,
    );
    assert.equal(
      corpoSospendi.piano?.numeroEsercizi,
      pianoPrima.numeroEsercizi,
    );

    // Verifica persistenza DB e lettura GET da parte del medico.
    const pianoDopo = await db
      .collection("pianiStimolazione")
      .findOne({ paziente: pazienteObjectId });
    assert.equal(pianoDopo?.stato, "SOSPESO");

    const rispostaGetDopo = await leggiPiano(
      baseUrl,
      ID_PAZIENTE_CON_PIANO,
      cookieMedico,
    );
    assert.equal(rispostaGetDopo.status, 200);
    assert.equal((await rispostaGetDopo.json()).piano?.stato, "SOSPESO");

    // Frame RF_MD_5_TF6 — Seconda sospensione su piano già SOSPESO -> 409.
    const rispostaGiaSospeso = await sospendiPiano(
      baseUrl,
      ID_PAZIENTE_CON_PIANO,
      cookieMedico,
    );
    assert.equal(rispostaGiaSospeso.status, 409);
    assert.equal(rispostaGiaSospeso.headers.get("cache-control"), "no-store");
    assert.ok((await rispostaGiaSospeso.json()).errore);

    // Frame RF_MD_5_TF7 — Criterio di accettazione lato paziente (RF_PZ_1):
    // statoPiano = "SOSPESO" (la View mostra "Piano sospeso") e avvio sessione bloccato con 409.
    const rispostaStatoPaziente = await fetch(
      `${baseUrl}/api/patient/sessions/current`,
      {
        headers: { Cookie: cookiePaziente },
        signal: AbortSignal.timeout(10_000),
      },
    );
    assert.equal(rispostaStatoPaziente.status, 200);
    const datiStatoPaziente = await rispostaStatoPaziente.json();
    assert.equal(datiStatoPaziente.statoPiano, "SOSPESO");

    const rispostaAvvioBloccato = await fetch(
      `${baseUrl}/api/patient/sessions`,
      {
        method: "POST",
        headers: { Cookie: cookiePaziente },
        signal: AbortSignal.timeout(10_000),
      },
    );
    assert.equal(rispostaAvvioBloccato.status, 409);
    const datiAvvioBloccato = await rispostaAvvioBloccato.json();
    assert.equal(datiAvvioBloccato.statoPiano, "SOSPESO");
    assert.ok(datiAvvioBloccato.errore);

    // Nessuna nuova sessione deve essere stata creata mentre il piano è sospeso.
    assert.equal(
      await db
        .collection("sessioniStimolazione")
        .countDocuments({ paziente: pazienteObjectId }),
      sessioniPrima,
    );
  },
);
