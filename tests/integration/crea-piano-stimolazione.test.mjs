import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { setTimeout } from "node:timers/promises";
import { test } from "node:test";
import { promisify } from "node:util";
import mongoose from "mongoose";

const execFileAsync = promisify(execFile);

// Dati fittizi definiti nel seed condiviso (src/db/setup/seed/).
const ID_MEDICO_SEED = "665000000000000000000002";
const ID_SECONDO_MEDICO = "665000000000000000000092";
const ID_PAZIENTE_CON_PIANO = "665000000000000000000005";
const ID_PAZIENTE_SENZA_PIANO = "665000000000000000000006";
const ID_PAZIENTE_INESISTENTE = "665000000000000000000999";

const EMAIL_ADMIN_SEED = "admin@mindcompanion.test";
const EMAIL_MEDICO_SEED = "medico@mindcompanion.test";
const EMAIL_TUTORE_SEED = "tutore@mindcompanion.test";
const EMAIL_PAZIENTE_SEED = "paziente@mindcompanion.test";
const EMAIL_NUTRIZIONISTA_SEED = "nutrizionista@mindcompanion.test";
const PASSWORD_SEED = "mindcompanion";

function creaUriDatabaseIsolato(uriBase) {
  const url = new URL(uriBase);
  url.pathname = `/mindcompanion_test_rf_md_1_${randomBytes(4).toString("hex")}`;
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

async function leggiPiano(baseUrl, pazienteId, cookie) {
  const headers = cookie ? { Cookie: cookie } : {};
  return fetch(
    `${baseUrl}/api/doctor/patients/${encodeURIComponent(pazienteId)}/stimulation-plan`,
    {
      headers,
      signal: AbortSignal.timeout(10_000),
    },
  );
}

async function inviaCreazionePiano(baseUrl, pazienteId, body, cookie) {
  const headers = { "Content-Type": "application/json" };
  if (cookie) headers.Cookie = cookie;
  return fetch(
    `${baseUrl}/api/doctor/patients/${encodeURIComponent(pazienteId)}/stimulation-plan`,
    {
      method: "POST",
      headers,
      body: typeof body === "string" ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    },
  );
}

// Verifica RF_MD_1 (CreazionePianoStimolazione, UC_MD_2): autorizzazione per ruolo e
// associazione (401/403), validazione parametri (400), vincolo 0..1 (409) e creazione
// valida in stato ATTIVO con dataCreazione (201).
test(
  "GET e POST /api/doctor/patients/[id]/stimulation-plan verificano RBAC, validazione, 409 e creazione (RF_MD_1)",
  { timeout: 60_000 },
  async (context) => {
    assert.ok(
      process.env.MONGODB_URI,
      "Imposta MONGODB_URI verso un database di test",
    );

    const uriTest = creaUriDatabaseIsolato(process.env.MONGODB_URI);
    const envTest = { ...process.env, MONGODB_URI: uriTest };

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
      nome: "Giulia",
      cognome: "Conti",
      codiceFiscale: "CNTGLI78B42H703W",
      email: "medico2@mindcompanion.test",
      dataNascita: new Date("1978-02-02T00:00:00Z"),
      ruolo: "MEDICO",
      codiceMedico: "MED-0002",
      specializzazione: "Geriatria",
      passwordHash: medicoSeed.passwordHash,
    });

    const port = process.env.PIANO_STIMOLAZIONE_TEST_PORT ?? "3914";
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
      "medico2@mindcompanion.test",
    );
    const cookieAdmin = await effettuaLogin(baseUrl, EMAIL_ADMIN_SEED);
    const cookieTutore = await effettuaLogin(baseUrl, EMAIL_TUTORE_SEED);
    const cookiePaziente = await effettuaLogin(baseUrl, EMAIL_PAZIENTE_SEED);
    const cookieNutrizionista = await effettuaLogin(
      baseUrl,
      EMAIL_NUTRIZIONISTA_SEED,
    );

    // Frame RF_MD_1 — 401 senza sessione autenticata.
    assert.equal(
      (await leggiPiano(baseUrl, ID_PAZIENTE_CON_PIANO)).status,
      401,
    );
    assert.equal(
      (
        await inviaCreazionePiano(baseUrl, ID_PAZIENTE_CON_PIANO, {
          livelloDifficolta: 2,
          numeroEsercizi: 10,
        })
      ).status,
      401,
    );

    // Frame RF_MD_1 — 403 per ruoli diversi da MEDICO.
    for (const cookieAltroRuolo of [
      cookieAdmin,
      cookieTutore,
      cookiePaziente,
      cookieNutrizionista,
    ]) {
      const rispostaPost = await inviaCreazionePiano(
        baseUrl,
        ID_PAZIENTE_CON_PIANO,
        { livelloDifficolta: 2, numeroEsercizi: 10 },
        cookieAltroRuolo,
      );
      assert.equal(rispostaPost.status, 403);
    }

    // Frame RF_MD_1 — 403 per id non valido, paziente inesistente o non associato al medico.
    for (const idNonConsentito of [
      "id-non-valido",
      ID_PAZIENTE_INESISTENTE,
      ID_PAZIENTE_SENZA_PIANO,
    ]) {
      assert.equal(
        (await leggiPiano(baseUrl, idNonConsentito, cookieMedico)).status,
        403,
      );
      const rispostaNegata = await inviaCreazionePiano(
        baseUrl,
        idNonConsentito,
        { livelloDifficolta: 99, numeroEsercizi: 1 },
        cookieMedico,
      );
      assert.equal(rispostaNegata.status, 403);
      assert.equal(rispostaNegata.headers.get("cache-control"), "no-store");
    }

    // Frame RF_MD_1 — 403 per un altro medico non associato al paziente.
    assert.equal(
      (
        await inviaCreazionePiano(
          baseUrl,
          ID_PAZIENTE_CON_PIANO,
          { livelloDifficolta: 2, numeroEsercizi: 10 },
          cookieSecondoMedico,
        )
      ).status,
      403,
    );

    // Frame RF_MD_1 — 409 se il paziente associato ha già un piano di stimolazione (seed ATTIVO).
    const rispostaConflitto = await inviaCreazionePiano(
      baseUrl,
      ID_PAZIENTE_CON_PIANO,
      { livelloDifficolta: 3, numeroEsercizi: 12 },
      cookieMedico,
    );
    assert.equal(rispostaConflitto.status, 409);
    assert.equal(rispostaConflitto.headers.get("cache-control"), "no-store");

    // Associa Maria Ferrari (senza piano) al medico seed per verificare 404, 400 e 201.
    await db
      .collection("utenti")
      .updateOne(
        { _id: new mongoose.Types.ObjectId(ID_PAZIENTE_SENZA_PIANO) },
        { $set: { medico: new mongoose.Types.ObjectId(ID_MEDICO_SEED) } },
      );

    // GET su paziente associato senza piano -> 404 con pianoAssente: true.
    const rispostaAssente = await leggiPiano(
      baseUrl,
      ID_PAZIENTE_SENZA_PIANO,
      cookieMedico,
    );
    assert.equal(rispostaAssente.status, 404);
    assert.equal(rispostaAssente.headers.get("cache-control"), "no-store");
    const datiAssente = await rispostaAssente.json();
    assert.equal(datiAssente.pianoAssente, true);

    // Frame RF_MD_1 / UC_MD_2 8.e1 — 400 per JSON non valido, campi mancanti, non interi o fuori intervallo.
    for (const bodyInvalido of [
      "{non-json",
      {},
      { livelloDifficolta: 0, numeroEsercizi: 10 },
      { livelloDifficolta: 6, numeroEsercizi: 10 },
      { livelloDifficolta: 2.5, numeroEsercizi: 10 },
      { livelloDifficolta: 2, numeroEsercizi: 4 },
      { livelloDifficolta: 2, numeroEsercizi: 21 },
      { livelloDifficolta: 2, numeroEsercizi: "abc" },
    ]) {
      const rispostaInvalida = await inviaCreazionePiano(
        baseUrl,
        ID_PAZIENTE_SENZA_PIANO,
        bodyInvalido,
        cookieMedico,
      );
      assert.equal(rispostaInvalida.status, 400);
      assert.equal(rispostaInvalida.headers.get("cache-control"), "no-store");
      const corpoErrore = await rispostaInvalida.json();
      assert.ok(corpoErrore.errore);
      assert.ok(corpoErrore.campi);
    }

    // Nessun piano salvato dopo i tentativi non validi.
    const pianoDopoErrori = await db.collection("pianiStimolazione").findOne({
      paziente: new mongoose.Types.ObjectId(ID_PAZIENTE_SENZA_PIANO),
    });
    assert.equal(pianoDopoErrori, null);

    // Frame RF_MD_1 / UC_MD_2 passi 7–9 — 201 creazione valida in stato ATTIVO con dataCreazione.
    const primaDellaCreazione = Date.now();
    const rispostaCreata = await inviaCreazionePiano(
      baseUrl,
      ID_PAZIENTE_SENZA_PIANO,
      { livelloDifficolta: 3, numeroEsercizi: 12 },
      cookieMedico,
    );
    assert.equal(rispostaCreata.status, 201);
    assert.equal(rispostaCreata.headers.get("cache-control"), "no-store");

    const { piano } = await rispostaCreata.json();
    assert.equal(piano.pazienteId, ID_PAZIENTE_SENZA_PIANO);
    assert.equal(piano.stato, "ATTIVO");
    assert.equal(piano.livelloDifficolta, 3);
    assert.equal(piano.numeroEsercizi, 12);
    assert.equal(piano.dataUltimaRevisione, null);
    const dataCreazioneMs = Date.parse(piano.dataCreazione);
    assert.ok(
      Number.isFinite(dataCreazioneMs) &&
        dataCreazioneMs >= primaDellaCreazione - 5_000,
      "dataCreazione deve essere valorizzata correttamente",
    );

    // Verifica persistenza in MongoDB e lettura tramite GET.
    const pianoSalvato = await db.collection("pianiStimolazione").findOne({
      paziente: new mongoose.Types.ObjectId(ID_PAZIENTE_SENZA_PIANO),
    });
    assert.ok(pianoSalvato);
    assert.equal(pianoSalvato.stato, "ATTIVO");
    assert.equal(pianoSalvato.livelloDifficolta, 3);
    assert.equal(pianoSalvato.numeroEsercizi, 12);

    const rispostaGet = await leggiPiano(
      baseUrl,
      ID_PAZIENTE_SENZA_PIANO,
      cookieMedico,
    );
    assert.equal(rispostaGet.status, 200);
    assert.equal(rispostaGet.headers.get("cache-control"), "no-store");
    const datiGet = await rispostaGet.json();
    assert.deepEqual(datiGet.piano, piano);

    // Un secondo POST sullo stesso paziente (anche se il piano viene sospeso) risponde 409.
    assert.equal(
      (
        await inviaCreazionePiano(
          baseUrl,
          ID_PAZIENTE_SENZA_PIANO,
          { livelloDifficolta: 4, numeroEsercizi: 15 },
          cookieMedico,
        )
      ).status,
      409,
    );

    await db
      .collection("pianiStimolazione")
      .updateOne(
        { paziente: new mongoose.Types.ObjectId(ID_PAZIENTE_SENZA_PIANO) },
        { $set: { stato: "SOSPESO" } },
      );

    assert.equal(
      (
        await inviaCreazionePiano(
          baseUrl,
          ID_PAZIENTE_SENZA_PIANO,
          { livelloDifficolta: 4, numeroEsercizi: 15 },
          cookieMedico,
        )
      ).status,
      409,
    );
  },
);
