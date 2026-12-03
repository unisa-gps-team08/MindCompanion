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
const ID_SECONDO_MEDICO = "665000000000000000000096";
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
  url.pathname = `/mindcompanion_test_rf_md_4_${randomBytes(4).toString("hex")}`;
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

async function revisionaPiano(baseUrl, pazienteId, body, cookie) {
  const headers = { "Content-Type": "application/json" };
  if (cookie) headers.Cookie = cookie;
  return fetch(
    `${baseUrl}/api/doctor/patients/${encodeURIComponent(pazienteId)}/stimulation-plan`,
    {
      method: "PUT",
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    },
  );
}

async function avviaSessionePaziente(baseUrl, cookie) {
  return fetch(`${baseUrl}/api/patient/sessions`, {
    method: "POST",
    headers: { Cookie: cookie },
    signal: AbortSignal.timeout(15_000),
  });
}

// Verifica RF_MD_4 (RevisionePianoStimolazione, UC_MD_1, SD_UC_MD_1):
// RBAC (401/403), validazione 400 (10.e1), piano assente 404, revisione piano ATTIVO (200 +
// dataUltimaRevisione), blocco 409 su piano SOSPESO (4.a1), e criterio di accettazione sulle
// sessioni (la sessione in corso mantiene i vecchi parametri, la successiva usa i nuovi).
test(
  "PUT /api/doctor/patients/[id]/stimulation-plan aggiorna solo piani ATTIVO e applica i nuovi parametri dalla sessione successiva (RF_MD_4)",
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
      nome: "Elena",
      cognome: "Greco",
      codiceFiscale: "GRCLNE81E20H703M",
      email: "medico5@mindcompanion.test",
      dataNascita: new Date("1981-05-20T00:00:00Z"),
      ruolo: "MEDICO",
      codiceMedico: "MED-0005",
      specializzazione: "Geriatria",
      passwordHash: medicoSeed.passwordHash,
    });

    const port = process.env.REVISIONA_PIANO_TEST_PORT ?? "3917";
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
      "medico5@mindcompanion.test",
    );
    const cookieAdmin = await effettuaLogin(baseUrl, EMAIL_ADMIN_SEED);
    const cookieTutore = await effettuaLogin(baseUrl, EMAIL_TUTORE_SEED);
    const cookiePaziente = await effettuaLogin(baseUrl, EMAIL_PAZIENTE_SEED);
    const cookieNutrizionista = await effettuaLogin(
      baseUrl,
      EMAIL_NUTRIZIONISTA_SEED,
    );

    const pazienteObjectId = new mongoose.Types.ObjectId(ID_PAZIENTE_CON_PIANO);
    const parametriValidi = { livelloDifficolta: 3, numeroEsercizi: 12 };

    // Frame RF_MD_4_TF1 — 401 senza sessione autenticata.
    assert.equal(
      (await revisionaPiano(baseUrl, ID_PAZIENTE_CON_PIANO, parametriValidi))
        .status,
      401,
    );

    // Frame RF_MD_4_TF2 — 403 per ruoli diversi da MEDICO.
    for (const cookieAltroRuolo of [
      cookieAdmin,
      cookieTutore,
      cookiePaziente,
      cookieNutrizionista,
    ]) {
      const risposta = await revisionaPiano(
        baseUrl,
        ID_PAZIENTE_CON_PIANO,
        parametriValidi,
        cookieAltroRuolo,
      );
      assert.equal(risposta.status, 403);
    }

    // Frame RF_MD_4_TF3 — 403 per id non valido, paziente inesistente o non associato.
    for (const idNonConsentito of [
      "id-non-valido",
      ID_PAZIENTE_INESISTENTE,
      ID_PAZIENTE_SENZA_PIANO,
    ]) {
      const risposta = await revisionaPiano(
        baseUrl,
        idNonConsentito,
        parametriValidi,
        cookieMedico,
      );
      assert.equal(risposta.status, 403);
      assert.equal(risposta.headers.get("cache-control"), "no-store");
    }

    // Frame RF_MD_4_TF3 — 403 per un altro medico non associato al paziente.
    assert.equal(
      (
        await revisionaPiano(
          baseUrl,
          ID_PAZIENTE_CON_PIANO,
          parametriValidi,
          cookieSecondoMedico,
        )
      ).status,
      403,
    );

    // Frame RF_MD_4_TF4 — 400 per parametri mancanti o fuori intervallo (UC_MD_1 10.e1); piano invariato.
    const pianoOriginale = await db
      .collection("pianiStimolazione")
      .findOne({ paziente: pazienteObjectId });
    assert.equal(pianoOriginale?.stato, "ATTIVO");

    for (const bodyNonValido of [
      { livelloDifficolta: 0, numeroEsercizi: 10 },
      { livelloDifficolta: 6, numeroEsercizi: 10 },
      { livelloDifficolta: 2, numeroEsercizi: 4 },
      { livelloDifficolta: 2, numeroEsercizi: 21 },
      { livelloDifficolta: "2.5", numeroEsercizi: "abc" },
    ]) {
      const risposta = await revisionaPiano(
        baseUrl,
        ID_PAZIENTE_CON_PIANO,
        bodyNonValido,
        cookieMedico,
      );
      assert.equal(risposta.status, 400);
      assert.equal(risposta.headers.get("cache-control"), "no-store");
      const corpo = await risposta.json();
      assert.ok(corpo.campi && Object.keys(corpo.campi).length > 0);
    }

    const pianoDopo400 = await db
      .collection("pianiStimolazione")
      .findOne({ paziente: pazienteObjectId });
    assert.equal(
      pianoDopo400?.livelloDifficolta,
      pianoOriginale.livelloDifficolta,
    );
    assert.equal(pianoDopo400?.numeroEsercizi, pianoOriginale.numeroEsercizi);

    // Associa il secondo paziente (senza piano) al medico seed per verificare il 404.
    await db
      .collection("utenti")
      .updateOne(
        { _id: new mongoose.Types.ObjectId(ID_PAZIENTE_SENZA_PIANO) },
        { $set: { medico: new mongoose.Types.ObjectId(ID_MEDICO_SEED) } },
      );

    // Frame RF_MD_4_TF5 — 404 con pianoAssente: true se il paziente associato non ha un piano.
    const rispostaAssente = await revisionaPiano(
      baseUrl,
      ID_PAZIENTE_SENZA_PIANO,
      parametriValidi,
      cookieMedico,
    );
    assert.equal(rispostaAssente.status, 404);
    assert.equal(rispostaAssente.headers.get("cache-control"), "no-store");
    assert.equal((await rispostaAssente.json()).pianoAssente, true);

    // Frame RF_MD_4_TF8 (parte 1) — Il paziente avvia una sessione con i vecchi parametri del piano.
    const rispostaAvvioVecchio = await avviaSessionePaziente(
      baseUrl,
      cookiePaziente,
    );
    assert.equal(rispostaAvvioVecchio.status, 201);
    const sessioneInCorso = await rispostaAvvioVecchio.json();
    assert.equal(
      sessioneInCorso.livelloDifficolta,
      pianoOriginale.livelloDifficolta,
    );
    assert.equal(sessioneInCorso.totale, pianoOriginale.numeroEsercizi);

    // Frame RF_MD_4_TF6 — Revisione piano ATTIVO (200): aggiorna parametri e dataUltimaRevisione.
    const nuoviParametri = { livelloDifficolta: 4, numeroEsercizi: 15 };
    const rispostaRevisione = await revisionaPiano(
      baseUrl,
      ID_PAZIENTE_CON_PIANO,
      nuoviParametri,
      cookieMedico,
    );
    assert.equal(rispostaRevisione.status, 200);
    assert.equal(rispostaRevisione.headers.get("cache-control"), "no-store");
    const corpoRevisione = await rispostaRevisione.json();
    assert.equal(corpoRevisione.piano?.stato, "ATTIVO");
    assert.equal(corpoRevisione.piano?.livelloDifficolta, 4);
    assert.equal(corpoRevisione.piano?.numeroEsercizi, 15);
    assert.ok(
      typeof corpoRevisione.piano?.dataUltimaRevisione === "string" &&
        !Number.isNaN(Date.parse(corpoRevisione.piano.dataUltimaRevisione)),
      "dataUltimaRevisione deve essere valorizzata con una data ISO valida",
    );

    const pianoAggiornatoDb = await db
      .collection("pianiStimolazione")
      .findOne({ paziente: pazienteObjectId });
    assert.equal(pianoAggiornatoDb?.livelloDifficolta, 4);
    assert.equal(pianoAggiornatoDb?.numeroEsercizi, 15);
    assert.ok(pianoAggiornatoDb?.dataUltimaRevisione instanceof Date);

    // Frame RF_MD_4_TF8 (parte 2) — La sessione già in corso termina/riprende con i VECCHI parametri.
    const rispostaRipresa = await avviaSessionePaziente(
      baseUrl,
      cookiePaziente,
    );
    assert.equal(rispostaRipresa.status, 200);
    const sessioneRipresa = await rispostaRipresa.json();
    assert.equal(sessioneRipresa.sessioneId, sessioneInCorso.sessioneId);
    assert.equal(
      sessioneRipresa.livelloDifficolta,
      pianoOriginale.livelloDifficolta,
    );
    assert.equal(sessioneRipresa.totale, pianoOriginale.numeroEsercizi);

    // Frame RF_MD_4_TF8 (parte 3) — Sposta la sessione precedente a ieri: la sessione successiva usa i NUOVI parametri.
    const ieri = new Date(Date.now() - 48 * 60 * 60 * 1000);
    await db
      .collection("sessioniStimolazione")
      .updateOne(
        { _id: new mongoose.Types.ObjectId(sessioneInCorso.sessioneId) },
        { $set: { stato: "COMPLETATA", data: ieri } },
      );

    const rispostaNuovaSessione = await avviaSessionePaziente(
      baseUrl,
      cookiePaziente,
    );
    assert.equal(rispostaNuovaSessione.status, 201);
    const nuovaSessione = await rispostaNuovaSessione.json();
    assert.equal(nuovaSessione.livelloDifficolta, 4);
    assert.equal(nuovaSessione.totale, 15);

    // Frame RF_MD_4_TF7 — Piano SOSPESO: PUT risponde 409 con pianoSospeso: true e lascia il piano invariato.
    await db
      .collection("pianiStimolazione")
      .updateOne(
        { paziente: pazienteObjectId },
        { $set: { stato: "SOSPESO" } },
      );

    const rispostaSospeso = await revisionaPiano(
      baseUrl,
      ID_PAZIENTE_CON_PIANO,
      { livelloDifficolta: 1, numeroEsercizi: 6 },
      cookieMedico,
    );
    assert.equal(rispostaSospeso.status, 409);
    assert.equal(rispostaSospeso.headers.get("cache-control"), "no-store");
    const corpoSospeso = await rispostaSospeso.json();
    assert.equal(corpoSospeso.pianoSospeso, true);
    assert.ok(corpoSospeso.errore);

    const pianoSospesoDb = await db
      .collection("pianiStimolazione")
      .findOne({ paziente: pazienteObjectId });
    assert.equal(pianoSospesoDb?.stato, "SOSPESO");
    assert.equal(pianoSospesoDb?.livelloDifficolta, 4);
    assert.equal(pianoSospesoDb?.numeroEsercizi, 15);
  },
);
