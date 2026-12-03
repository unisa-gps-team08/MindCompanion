import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { setTimeout } from "node:timers/promises";
import { test } from "node:test";
import { promisify } from "node:util";
import mongoose from "mongoose";

const execFileAsync = promisify(execFile);

// Dati fittizi definiti nel seed condiviso (src/db/setup/seed/utenti.json).
const ID_MEDICO_SEED = "665000000000000000000002";
const ID_NUTRIZIONISTA_SEED = "665000000000000000000003";
const ID_TUTORE_SEED = "665000000000000000000004";
const ID_PAZIENTE_CON_ASSOCIAZIONI = "665000000000000000000005";
const ID_PAZIENTE_SENZA_ASSOCIAZIONI = "665000000000000000000006";
const ID_PAZIENTE_INESISTENTE = "665000000000000000000999";
const ID_SECONDO_MEDICO = "665000000000000000000092";
const ID_SECONDO_TUTORE = "665000000000000000000094";

const EMAIL_ADMIN_SEED = "admin@mindcompanion.test";
const EMAIL_MEDICO_SEED = "medico@mindcompanion.test";
const PASSWORD_SEED = "mindcompanion";

function creaUriDatabaseIsolato(uriBase) {
  const url = new URL(uriBase);
  url.pathname = `/mindcompanion_test_rf_ad_8_${randomBytes(4).toString("hex")}`;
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

async function inviaAssociazione(baseUrl, body, cookie) {
  const headers = { "Content-Type": "application/json" };
  if (cookie) headers.Cookie = cookie;

  return fetch(`${baseUrl}/api/admin/associazioni`, {
    method: "POST",
    headers,
    body: typeof body === "string" ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
}

// Verifica RF_AD_8 (AssegnaAssociazioniUtente): autorizzazione, validazione input,
// esistenza paziente, regole di cardinalità (409) e creazione associazione valida (201).
test(
  "POST e GET /api/admin/associazioni verificano autorizzazione, input, cardinalità e salvataggio (RF_AD_8)",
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
    const utenteSeed = await db
      .collection("utenti")
      .findOne({ email: EMAIL_MEDICO_SEED });
    assert.ok(
      utenteSeed?.passwordHash,
      "Seed utenti non inizializzato correttamente",
    );

    // Inserisce un secondo medico e un secondo tutore fittizi per verificare i vincoli di cardinalità.
    await db.collection("utenti").insertMany([
      {
        _id: new mongoose.Types.ObjectId(ID_SECONDO_MEDICO),
        nome: "Giulia",
        cognome: "Conti",
        codiceFiscale: "CNTGLI78B42H703W",
        email: "medico2@mindcompanion.test",
        dataNascita: new Date("1978-02-02T00:00:00Z"),
        ruolo: "MEDICO",
        codiceMedico: "MED-0002",
        specializzazione: "Geriatria",
        passwordHash: utenteSeed.passwordHash,
      },
      {
        _id: new mongoose.Types.ObjectId(ID_SECONDO_TUTORE),
        nome: "Elena",
        cognome: "Moretti",
        codiceFiscale: "MRTLNE72D50H703V",
        email: "tutore2@mindcompanion.test",
        dataNascita: new Date("1972-04-10T00:00:00Z"),
        ruolo: "TUTORE",
        passwordHash: utenteSeed.passwordHash,
      },
    ]);

    const port = process.env.ASSOCIAZIONI_TEST_PORT ?? "3912";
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

    const cookieAdmin = await effettuaLogin(baseUrl, EMAIL_ADMIN_SEED);
    const cookieMedico = await effettuaLogin(baseUrl, EMAIL_MEDICO_SEED);

    // Frame RF_AD_8 — 401 senza sessione autenticata.
    const rispostaGetNonAutenticata = await fetch(
      `${baseUrl}/api/admin/associazioni?ruolo=MEDICO`,
      {
        signal: AbortSignal.timeout(10_000),
      },
    );
    assert.equal(rispostaGetNonAutenticata.status, 401);

    const rispostaPostNonAutenticata = await inviaAssociazione(baseUrl, {
      pazienteId: ID_PAZIENTE_SENZA_ASSOCIAZIONI,
      utenteId: ID_MEDICO_SEED,
      ruolo: "MEDICO",
    });
    assert.equal(rispostaPostNonAutenticata.status, 401);

    // Frame RF_AD_8 — 403 per utente autenticato con ruolo diverso da AMMINISTRATORE.
    const rispostaGetNonAutorizzata = await fetch(
      `${baseUrl}/api/admin/associazioni?ruolo=MEDICO`,
      {
        headers: { Cookie: cookieMedico },
        signal: AbortSignal.timeout(10_000),
      },
    );
    assert.equal(rispostaGetNonAutorizzata.status, 403);

    const rispostaPostNonAutorizzata = await inviaAssociazione(
      baseUrl,
      {
        pazienteId: ID_PAZIENTE_SENZA_ASSOCIAZIONI,
        utenteId: ID_MEDICO_SEED,
        ruolo: "MEDICO",
      },
      cookieMedico,
    );
    assert.equal(rispostaPostNonAutorizzata.status, 403);

    // Frame RF_AD_8 — 400 per input non validi (JSON invalido, ObjectId/ruolo errati, ruolo utente incoerente).
    const rispostaGetRuoloInvalido = await fetch(
      `${baseUrl}/api/admin/associazioni?ruolo=PAZIENTE`,
      {
        headers: { Cookie: cookieAdmin },
        signal: AbortSignal.timeout(10_000),
      },
    );
    assert.equal(rispostaGetRuoloInvalido.status, 400);

    const rispostaBodyInvalido = await inviaAssociazione(
      baseUrl,
      "{non-json",
      cookieAdmin,
    );
    assert.equal(rispostaBodyInvalido.status, 400);

    const rispostaIdInvalido = await inviaAssociazione(
      baseUrl,
      {
        pazienteId: "id-non-valido",
        utenteId: ID_MEDICO_SEED,
        ruolo: "MEDICO",
      },
      cookieAdmin,
    );
    assert.equal(rispostaIdInvalido.status, 400);

    const rispostaRuoloInvalido = await inviaAssociazione(
      baseUrl,
      {
        pazienteId: ID_PAZIENTE_SENZA_ASSOCIAZIONI,
        utenteId: ID_MEDICO_SEED,
        ruolo: "AMMINISTRATORE",
      },
      cookieAdmin,
    );
    assert.equal(rispostaRuoloInvalido.status, 400);

    const rispostaRuoloUtenteErrato = await inviaAssociazione(
      baseUrl,
      {
        pazienteId: ID_PAZIENTE_SENZA_ASSOCIAZIONI,
        utenteId: ID_TUTORE_SEED,
        ruolo: "MEDICO",
      },
      cookieAdmin,
    );
    assert.equal(rispostaRuoloUtenteErrato.status, 400);

    // Frame RF_AD_8 — 404 per paziente inesistente.
    const rispostaPazienteInesistente = await inviaAssociazione(
      baseUrl,
      {
        pazienteId: ID_PAZIENTE_INESISTENTE,
        utenteId: ID_MEDICO_SEED,
        ruolo: "MEDICO",
      },
      cookieAdmin,
    );
    assert.equal(rispostaPazienteInesistente.status, 404);

    // Frame RF_AD_8 — 409 per violazione cardinalità (medico/nutrizionista già presenti o tutore duplicato).
    const rispostaStessoMedico = await inviaAssociazione(
      baseUrl,
      {
        pazienteId: ID_PAZIENTE_CON_ASSOCIAZIONI,
        utenteId: ID_MEDICO_SEED,
        ruolo: "MEDICO",
      },
      cookieAdmin,
    );
    assert.equal(rispostaStessoMedico.status, 409);

    const rispostaAltroMedico = await inviaAssociazione(
      baseUrl,
      {
        pazienteId: ID_PAZIENTE_CON_ASSOCIAZIONI,
        utenteId: ID_SECONDO_MEDICO,
        ruolo: "MEDICO",
      },
      cookieAdmin,
    );
    assert.equal(rispostaAltroMedico.status, 409);

    const rispostaNutrizionistaEsistente = await inviaAssociazione(
      baseUrl,
      {
        pazienteId: ID_PAZIENTE_CON_ASSOCIAZIONI,
        utenteId: ID_NUTRIZIONISTA_SEED,
        ruolo: "NUTRIZIONISTA",
      },
      cookieAdmin,
    );
    assert.equal(rispostaNutrizionistaEsistente.status, 409);

    const rispostaTutoreDuplicato = await inviaAssociazione(
      baseUrl,
      {
        pazienteId: ID_PAZIENTE_CON_ASSOCIAZIONI,
        utenteId: ID_TUTORE_SEED,
        ruolo: "TUTORE",
      },
      cookieAdmin,
    );
    assert.equal(rispostaTutoreDuplicato.status, 409);

    // Frame RF_AD_8 — 201 per associazioni valide su paziente senza associazioni (medico, nutrizionista, più tutori).
    const rispostaCreaMedico = await inviaAssociazione(
      baseUrl,
      {
        pazienteId: ID_PAZIENTE_SENZA_ASSOCIAZIONI,
        utenteId: ID_MEDICO_SEED,
        ruolo: "MEDICO",
      },
      cookieAdmin,
    );
    assert.equal(rispostaCreaMedico.status, 201);

    const rispostaCreaNutrizionista = await inviaAssociazione(
      baseUrl,
      {
        pazienteId: ID_PAZIENTE_SENZA_ASSOCIAZIONI,
        utenteId: ID_NUTRIZIONISTA_SEED,
        ruolo: "NUTRIZIONISTA",
      },
      cookieAdmin,
    );
    assert.equal(rispostaCreaNutrizionista.status, 201);

    const rispostaCreaTutore1 = await inviaAssociazione(
      baseUrl,
      {
        pazienteId: ID_PAZIENTE_SENZA_ASSOCIAZIONI,
        utenteId: ID_TUTORE_SEED,
        ruolo: "TUTORE",
      },
      cookieAdmin,
    );
    assert.equal(rispostaCreaTutore1.status, 201);

    const rispostaCreaTutore2 = await inviaAssociazione(
      baseUrl,
      {
        pazienteId: ID_PAZIENTE_SENZA_ASSOCIAZIONI,
        utenteId: ID_SECONDO_TUTORE,
        ruolo: "TUTORE",
      },
      cookieAdmin,
    );
    assert.equal(rispostaCreaTutore2.status, 201);

    // Verifica persistenza in MongoDB delle associazioni create.
    const pazienteAggiornato = await db.collection("utenti").findOne({
      _id: new mongoose.Types.ObjectId(ID_PAZIENTE_SENZA_ASSOCIAZIONI),
    });
    assert.equal(String(pazienteAggiornato?.medico), ID_MEDICO_SEED);
    assert.equal(
      String(pazienteAggiornato?.nutrizionista),
      ID_NUTRIZIONISTA_SEED,
    );
    assert.deepEqual((pazienteAggiornato?.tutori ?? []).map(String), [
      ID_TUTORE_SEED,
      ID_SECONDO_TUTORE,
    ]);

    // Verifica risposta GET con le associazioni aggiornate e assenza di campi sensibili.
    const rispostaGet = await fetch(
      `${baseUrl}/api/admin/associazioni?ruolo=MEDICO`,
      {
        headers: { Cookie: cookieAdmin },
        signal: AbortSignal.timeout(10_000),
      },
    );
    assert.equal(rispostaGet.status, 200);
    assert.equal(rispostaGet.headers.get("cache-control"), "no-store");
    const datiGet = await rispostaGet.json();
    const pazienteInElenco = datiGet.pazienti.find(
      (p) => p.id === ID_PAZIENTE_SENZA_ASSOCIAZIONI,
    );
    assert.ok(
      pazienteInElenco,
      "Il paziente aggiornato deve comparire nella risposta GET",
    );
    assert.equal(pazienteInElenco.associazioni.medico, ID_MEDICO_SEED);
    assert.equal(
      pazienteInElenco.associazioni.nutrizionista,
      ID_NUTRIZIONISTA_SEED,
    );
    assert.deepEqual(pazienteInElenco.associazioni.tutori, [
      ID_TUTORE_SEED,
      ID_SECONDO_TUTORE,
    ]);
    assert.equal("passwordHash" in pazienteInElenco, false);
  },
);
