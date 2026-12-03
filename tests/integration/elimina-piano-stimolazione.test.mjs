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
const ID_SECONDO_MEDICO = "665000000000000000000093";
const ID_PAZIENTE_CON_PIANO = "665000000000000000000005";
const ID_PAZIENTE_SENZA_PIANO = "665000000000000000000006";
const ID_PAZIENTE_INESISTENTE = "665000000000000000000999";
const ID_PIANO_SEED = "665000000000000000000101";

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
  url.pathname = `/mindcompanion_test_rf_md_10_${randomBytes(4).toString("hex")}`;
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

async function eliminaPiano(baseUrl, pazienteId, cookie) {
  const headers = cookie ? { Cookie: cookie } : {};
  return fetch(
    `${baseUrl}/api/doctor/patients/${encodeURIComponent(pazienteId)}/stimulation-plan`,
    {
      method: "DELETE",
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

async function creaPiano(baseUrl, pazienteId, body, cookie) {
  return fetch(
    `${baseUrl}/api/doctor/patients/${encodeURIComponent(pazienteId)}/stimulation-plan`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    },
  );
}

// Verifica RF_MD_10 (EliminazionePianoStimolazione, statechart del piano):
// RBAC (401/403), piano assente (404), eliminazione da ATTIVO e da SOSPESO senza riferimenti
// orfani, preservazione delle sessioni svolte con piano: null e consultabilità dell'andamento.
test(
  "DELETE /api/doctor/patients/[id]/stimulation-plan elimina piani ATTIVO e SOSPESO senza orfani e preserva l'andamento (RF_MD_10)",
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
      nome: "Marco",
      cognome: "De Luca",
      codiceFiscale: "DLCMRC79C12H703K",
      email: "medico3@mindcompanion.test",
      dataNascita: new Date("1979-03-12T00:00:00Z"),
      ruolo: "MEDICO",
      codiceMedico: "MED-0003",
      specializzazione: "Neurologia",
      passwordHash: medicoSeed.passwordHash,
    });

    const port = process.env.ELIMINA_PIANO_TEST_PORT ?? "3915";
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
      "medico3@mindcompanion.test",
    );
    const cookieAdmin = await effettuaLogin(baseUrl, EMAIL_ADMIN_SEED);
    const cookieTutore = await effettuaLogin(baseUrl, EMAIL_TUTORE_SEED);
    const cookiePaziente = await effettuaLogin(baseUrl, EMAIL_PAZIENTE_SEED);
    const cookieNutrizionista = await effettuaLogin(
      baseUrl,
      EMAIL_NUTRIZIONISTA_SEED,
    );

    const pazienteObjectId = new mongoose.Types.ObjectId(ID_PAZIENTE_CON_PIANO);
    const pianoSeedObjectId = new mongoose.Types.ObjectId(ID_PIANO_SEED);

    // Frame RF_MD_10 — 401 senza sessione autenticata.
    assert.equal(
      (await eliminaPiano(baseUrl, ID_PAZIENTE_CON_PIANO)).status,
      401,
    );

    // Frame RF_MD_10 — 403 per ruoli diversi da MEDICO.
    for (const cookieAltroRuolo of [
      cookieAdmin,
      cookieTutore,
      cookiePaziente,
      cookieNutrizionista,
    ]) {
      const risposta = await eliminaPiano(
        baseUrl,
        ID_PAZIENTE_CON_PIANO,
        cookieAltroRuolo,
      );
      assert.equal(risposta.status, 403);
    }

    // Frame RF_MD_10 — 403 per id non valido, paziente inesistente o non associato.
    for (const idNonConsentito of [
      "id-non-valido",
      ID_PAZIENTE_INESISTENTE,
      ID_PAZIENTE_SENZA_PIANO,
    ]) {
      const risposta = await eliminaPiano(
        baseUrl,
        idNonConsentito,
        cookieMedico,
      );
      assert.equal(risposta.status, 403);
      assert.equal(risposta.headers.get("cache-control"), "no-store");
    }

    // Frame RF_MD_10 — 403 per un altro medico non associato al paziente.
    assert.equal(
      (
        await eliminaPiano(baseUrl, ID_PAZIENTE_CON_PIANO, cookieSecondoMedico)
      ).status,
      403,
    );

    // Associa il secondo paziente (senza piano) al medico seed per verificare il 404.
    await db
      .collection("utenti")
      .updateOne(
        { _id: new mongoose.Types.ObjectId(ID_PAZIENTE_SENZA_PIANO) },
        { $set: { medico: new mongoose.Types.ObjectId(ID_MEDICO_SEED) } },
      );

    // Frame RF_MD_10 — 404 con pianoAssente: true se il paziente associato non ha un piano.
    const rispostaAssente = await eliminaPiano(
      baseUrl,
      ID_PAZIENTE_SENZA_PIANO,
      cookieMedico,
    );
    assert.equal(rispostaAssente.status, 404);
    assert.equal(rispostaAssente.headers.get("cache-control"), "no-store");
    assert.equal((await rispostaAssente.json()).pianoAssente, true);

    // Precondizioni seed: 1 piano ATTIVO e 8 sessioni collegate al piano.
    assert.equal(
      await db
        .collection("pianiStimolazione")
        .countDocuments({ paziente: pazienteObjectId, stato: "ATTIVO" }),
      1,
    );
    assert.equal(
      await db
        .collection("sessioniStimolazione")
        .countDocuments({ paziente: pazienteObjectId, piano: pianoSeedObjectId }),
      8,
    );

    // Frame RF_MD_10 — Eliminazione piano ATTIVO (statechart ATTIVO -> stato finale).
    const rispostaDeleteAttivo = await eliminaPiano(
      baseUrl,
      ID_PAZIENTE_CON_PIANO,
      cookieMedico,
    );
    assert.equal(rispostaDeleteAttivo.status, 200);
    assert.equal(rispostaDeleteAttivo.headers.get("cache-control"), "no-store");
    assert.deepEqual(await rispostaDeleteAttivo.json(), {
      id: ID_PAZIENTE_CON_PIANO,
    });

    // Integrità DB: il piano è eliminato, le 8 sessioni restano al paziente con piano: null e zero riferimenti orfani.
    assert.equal(
      await db
        .collection("pianiStimolazione")
        .countDocuments({ paziente: pazienteObjectId }),
      0,
    );
    assert.equal(
      await db
        .collection("sessioniStimolazione")
        .countDocuments({ paziente: pazienteObjectId }),
      8,
      "Tutte le sessioni già svolte devono restare associate al paziente",
    );
    assert.equal(
      await db
        .collection("sessioniStimolazione")
        .countDocuments({ paziente: pazienteObjectId, piano: null }),
      8,
      "Tutte le sessioni del paziente devono avere piano: null",
    );
    assert.equal(
      await db
        .collection("sessioniStimolazione")
        .countDocuments({ piano: pianoSeedObjectId }),
      0,
      "Nessun riferimento orfano al piano eliminato deve restare nelle sessioni",
    );

    // La scheda torna senza piano (GET -> 404 pianoAssente: true -> "Aggiungi piano di stimolazione").
    const rispostaGetDopoDelete = await leggiPiano(
      baseUrl,
      ID_PAZIENTE_CON_PIANO,
      cookieMedico,
    );
    assert.equal(rispostaGetDopoDelete.status, 404);
    assert.equal((await rispostaGetDopoDelete.json()).pianoAssente, true);

    // Criterio di accettazione RF_MD_10: l'andamento del paziente resta consultabile con piano: null.
    const rispostaAndamento = await fetch(
      `${baseUrl}/api/doctor/patients/${ID_PAZIENTE_CON_PIANO}/progress`,
      {
        headers: { Cookie: cookieMedico },
        signal: AbortSignal.timeout(10_000),
      },
    );
    assert.equal(rispostaAndamento.status, 200);
    const datiAndamento = await rispostaAndamento.json();
    assert.equal(datiAndamento.piano, null);
    assert.equal(datiAndamento.sessioni.length, 8);
    assert.equal(datiAndamento.andamento.numeroSessioniCompletate, 7);
    assert.equal(datiAndamento.andamento.punteggioMedio, 77);

    // Seconda DELETE sul paziente ormai senza piano -> 404 pianoAssente: true.
    const rispostaSecondaDelete = await eliminaPiano(
      baseUrl,
      ID_PAZIENTE_CON_PIANO,
      cookieMedico,
    );
    assert.equal(rispostaSecondaDelete.status, 404);
    assert.equal((await rispostaSecondaDelete.json()).pianoAssente, true);

    // Frame RF_MD_10 — Eliminazione piano SOSPESO (statechart SOSPESO -> stato finale).
    const rispostaNuovoPiano = await creaPiano(
      baseUrl,
      ID_PAZIENTE_CON_PIANO,
      { livelloDifficolta: 3, numeroEsercizi: 12 },
      cookieMedico,
    );
    assert.equal(rispostaNuovoPiano.status, 201);
    const { piano: pianoCreato } = await rispostaNuovoPiano.json();
    const nuovoPianoObjectId = new mongoose.Types.ObjectId(pianoCreato.id);

    await db
      .collection("pianiStimolazione")
      .updateOne({ _id: nuovoPianoObjectId }, { $set: { stato: "SOSPESO" } });

    // Collega una sessione esistente al nuovo piano per verificare lo scollegamento anche da SOSPESO.
    await db
      .collection("sessioniStimolazione")
      .updateOne(
        { paziente: pazienteObjectId },
        { $set: { piano: nuovoPianoObjectId } },
      );

    const rispostaDeleteSospeso = await eliminaPiano(
      baseUrl,
      ID_PAZIENTE_CON_PIANO,
      cookieMedico,
    );
    assert.equal(rispostaDeleteSospeso.status, 200);
    assert.equal(
      await db
        .collection("pianiStimolazione")
        .countDocuments({ _id: nuovoPianoObjectId }),
      0,
    );
    assert.equal(
      await db
        .collection("sessioniStimolazione")
        .countDocuments({ piano: nuovoPianoObjectId }),
      0,
      "Nessun riferimento orfano deve restare dopo l'eliminazione di un piano SOSPESO",
    );
    assert.equal(
      await db
        .collection("sessioniStimolazione")
        .countDocuments({ paziente: pazienteObjectId, piano: null }),
      8,
    );
  },
);
