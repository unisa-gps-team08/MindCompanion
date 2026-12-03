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
const ID_SECONDO_MEDICO = "665000000000000000000092";
const ID_PAZIENTE_CON_SESSIONI = "665000000000000000000005";
const ID_PAZIENTE_SENZA_SESSIONI = "665000000000000000000006";
const ID_PAZIENTE_INESISTENTE = "665000000000000000000999";
const ID_PIANO_SEED = "665000000000000000000101";
const ID_SESSIONE_INTERROTTA_SEED = "665000000000000000000407";
const ID_SESSIONE_PIU_RECENTE_SEED = "665000000000000000000408";
const ID_SESSIONE_MENO_RECENTE_SEED = "665000000000000000000401";

const EMAIL_ADMIN_SEED = "admin@mindcompanion.test";
const EMAIL_MEDICO_SEED = "medico@mindcompanion.test";
const EMAIL_TUTORE_SEED = "tutore@mindcompanion.test";
const EMAIL_PAZIENTE_SEED = "paziente@mindcompanion.test";
const PASSWORD_SEED = "mindcompanion";
const CHIAVE_CIFRATURA_TEST = scryptSync(
  "mindcompanion-solo-sviluppo",
  "mindcompanion",
  32,
).toString("base64");

const DATE_COMPLETATE_SEED = [
  "2026-11-11T09:30:00Z",
  "2026-11-14T10:15:00Z",
  "2026-11-17T09:45:00Z",
  "2026-11-20T15:00:00Z",
  "2026-11-22T10:30:00Z",
  "2026-11-25T09:20:00Z",
  "2026-12-01T10:00:00Z",
];

const MS_PER_GIORNO = 86_400_000;

function creaUriDatabaseIsolato(uriBase) {
  const url = new URL(uriBase);
  url.pathname = `/mindcompanion_test_rf_md_2_${randomBytes(4).toString("hex")}`;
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

async function richiediAndamento(baseUrl, pazienteId, cookie) {
  const headers = cookie ? { Cookie: cookie } : {};
  return fetch(
    `${baseUrl}/api/doctor/patients/${encodeURIComponent(pazienteId)}/progress`,
    {
      headers,
      signal: AbortSignal.timeout(10_000),
    },
  );
}

function frequenzaAttesaSeed(riferimentoMs) {
  const inizio = riferimentoMs - 28 * MS_PER_GIORNO;
  const nellaFinestra = DATE_COMPLETATE_SEED.filter((iso) => {
    const timestamp = Date.parse(iso);
    return timestamp >= inizio && timestamp <= riferimentoMs;
  }).length;
  return Math.round((nellaFinestra / 4) * 10) / 10;
}

// Verifica RF_MD_2 (VisualizzaAndamentoPaziente, UC_MD_1 passi 5–6 e 6.a1):
// autorizzazione per ruolo e associazione, decifratura sessioni del seed F2,
// calcolo indicatori, assenza di leak su esercizi/risposte e andamento vuoto.
test(
  "GET /api/doctor/patients/[id]/progress verifica RBAC, associazione, seed F2 e stato vuoto (RF_MD_2)",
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

    // Inserisce un secondo medico fittizio non associato al paziente per verificare il 403.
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

    const port = process.env.ANDAMENTO_TEST_PORT ?? "3913";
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

    // Frame RF_MD_2 — 401 senza sessione autenticata.
    const rispostaNonAutenticata = await richiediAndamento(
      baseUrl,
      ID_PAZIENTE_CON_SESSIONI,
    );
    assert.equal(rispostaNonAutenticata.status, 401);

    // Frame RF_MD_2 — 403 per ruoli diversi da MEDICO.
    for (const cookieAltroRuolo of [
      cookieAdmin,
      cookieTutore,
      cookiePaziente,
    ]) {
      const rispostaRuoloErrato = await richiediAndamento(
        baseUrl,
        ID_PAZIENTE_CON_SESSIONI,
        cookieAltroRuolo,
      );
      assert.equal(rispostaRuoloErrato.status, 403);
    }

    // Frame RF_MD_2 — 403 per id non valido, paziente inesistente o non associato al medico.
    for (const idNonConsentito of [
      "id-non-valido",
      ID_PAZIENTE_INESISTENTE,
      ID_PAZIENTE_SENZA_SESSIONI,
    ]) {
      const rispostaNegata = await richiediAndamento(
        baseUrl,
        idNonConsentito,
        cookieMedico,
      );
      assert.equal(rispostaNegata.status, 403);
      assert.equal(rispostaNegata.headers.get("cache-control"), "no-store");
    }

    // Frame RF_MD_2 — 403 per un altro medico non associato al paziente del seed.
    const rispostaAltroMedico = await richiediAndamento(
      baseUrl,
      ID_PAZIENTE_CON_SESSIONI,
      cookieSecondoMedico,
    );
    assert.equal(rispostaAltroMedico.status, 403);

    // Frame RF_MD_2 — 200 per paziente associato con le sessioni del seed F2.
    const primaRichiestaMs = Date.now();
    const rispostaSeed = await richiediAndamento(
      baseUrl,
      ID_PAZIENTE_CON_SESSIONI,
      cookieMedico,
    );
    assert.equal(rispostaSeed.status, 200);
    assert.equal(rispostaSeed.headers.get("cache-control"), "no-store");

    const datiSeed = await rispostaSeed.json();
    assert.deepEqual(datiSeed.paziente, {
      id: ID_PAZIENTE_CON_SESSIONI,
      nome: "Giuseppe",
      cognome: "Russo",
      codiceFiscale: "RSSGPP45H15H703M",
    });
    assert.equal("passwordHash" in datiSeed.paziente, false);

    assert.equal(datiSeed.piano?.id, ID_PIANO_SEED);
    assert.equal(datiSeed.piano?.stato, "ATTIVO");
    assert.equal(datiSeed.piano?.livelloDifficolta, 2);
    assert.equal(datiSeed.piano?.numeroEsercizi, 10);

    assert.equal(datiSeed.andamento.numeroSessioniCompletate, 7);
    assert.equal(datiSeed.andamento.punteggioMedio, 77);
    assert.equal(datiSeed.andamento.livelloAttuale, 2);
    assert.equal(
      datiSeed.andamento.frequenzaSettimanale,
      frequenzaAttesaSeed(primaRichiestaMs),
    );
    assert.deepEqual(
      datiSeed.andamento.serieStorica.map((punto) => punto.punteggio),
      [55, 70, 80, 80, 75, 90, 90],
    );

    // Storico sessioni: 8 sessioni ordinate dalla più recente alla meno recente, senza soluzioni o risposte.
    assert.equal(datiSeed.sessioni.length, 8);
    assert.equal(datiSeed.sessioni[0].id, ID_SESSIONE_PIU_RECENTE_SEED);
    assert.equal(datiSeed.sessioni[0].stato, "COMPLETATA");
    assert.equal(datiSeed.sessioni[0].punteggio, 90);
    assert.equal(datiSeed.sessioni[0].eserciziSvolti, 5);
    assert.equal(datiSeed.sessioni[0].eserciziTotali, 5);
    assert.equal(datiSeed.sessioni[7].id, ID_SESSIONE_MENO_RECENTE_SEED);

    const sessioneInterrotta = datiSeed.sessioni.find(
      (s) => s.id === ID_SESSIONE_INTERROTTA_SEED,
    );
    assert.ok(sessioneInterrotta, "La sessione interrotta deve comparire nello storico");
    assert.equal(sessioneInterrotta.stato, "INTERROTTA");
    assert.equal(sessioneInterrotta.punteggio, null);
    assert.equal(sessioneInterrotta.eserciziSvolti, 2);
    assert.equal(sessioneInterrotta.eserciziTotali, 5);

    const testoRisposta = JSON.stringify(datiSeed);
    assert.equal(testoRisposta.includes("enc:v1:"), false);
    for (const sessione of datiSeed.sessioni) {
      assert.equal("esercizi" in sessione, false);
      assert.equal("risposte" in sessione, false);
      assert.equal("rispostaCorretta" in sessione, false);
    }

    // Frame RF_MD_2 / UC_MD_1 6.a1 — 200 per paziente associato senza sessioni svolte.
    await db
      .collection("utenti")
      .updateOne(
        { _id: new mongoose.Types.ObjectId(ID_PAZIENTE_SENZA_SESSIONI) },
        { $set: { medico: new mongoose.Types.ObjectId(ID_MEDICO_SEED) } },
      );

    const rispostaVuota = await richiediAndamento(
      baseUrl,
      ID_PAZIENTE_SENZA_SESSIONI,
      cookieMedico,
    );
    assert.equal(rispostaVuota.status, 200);
    assert.equal(rispostaVuota.headers.get("cache-control"), "no-store");

    const datiVuoti = await rispostaVuota.json();
    assert.equal(datiVuoti.paziente.id, ID_PAZIENTE_SENZA_SESSIONI);
    assert.equal(datiVuoti.piano, null);
    assert.deepEqual(datiVuoti.andamento, {
      numeroSessioniCompletate: 0,
      frequenzaSettimanale: 0,
      punteggioMedio: null,
      livelloAttuale: null,
      serieStorica: [],
    });
    assert.deepEqual(datiVuoti.sessioni, []);
  },
);
