import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { randomBytes, scryptSync } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:net";
import { after, before } from "node:test";
import { setTimeout } from "node:timers/promises";
import { promisify } from "node:util";
import mongoose from "mongoose";

const execFileAsync = promisify(execFile);

const TIMEOUT_AVVIO_MS = 60_000;

// `next start` gira in produzione, dove CHIAVE_CIFRATURA è obbligatoria (src/db/crittografia.ts).
// Senza una chiave impostata si usa quella di sviluppo, la stessa del seed: così seed, fixture e
// server cifrano e decifrano con la stessa chiave.
function chiaveCifraturaDiTest() {
  return (
    process.env.CHIAVE_CIFRATURA ??
    scryptSync("mindcompanion-solo-sviluppo", "mindcompanion", 32).toString("base64")
  );
}
const HOST = "127.0.0.1";

// MongoDB accetta nomi di database fino a 63 caratteri.
function creaUriDatabaseIsolato(uriBase, nome) {
  const suffisso = nome.toLowerCase().replace(/[^a-z0-9_]/g, "_").slice(0, 30);
  const url = new URL(uriBase);
  url.pathname = `/mc_test_${suffisso}_${randomBytes(4).toString("hex")}`;
  return url.toString();
}

async function trovaPortaLibera() {
  const server = createServer();
  server.listen(0, HOST);
  await once(server, "listening");
  const { port } = server.address();
  server.close();
  await once(server, "close");
  return port;
}

async function attendiServerPronto(baseUrl, server) {
  const scadenza = Date.now() + TIMEOUT_AVVIO_MS;
  let ultimoErrore;

  while (Date.now() < scadenza) {
    assert.equal(server.exitCode, null, "Next.js si è arrestato prima di diventare pronto");
    try {
      const risposta = await fetch(`${baseUrl}/api/health`, {
        signal: AbortSignal.timeout(5_000),
      });
      if (risposta.status === 200) return;
    } catch (errore) {
      ultimoErrore = errore;
    }
    await setTimeout(500);
  }

  throw new Error("Next.js non ha risposto su /api/health entro il timeout", {
    cause: ultimoErrore,
  });
}

function avviaNext(port, env) {
  // `next start` richiede una build di produzione (`pnpm build`) già presente in .next/.
  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "--hostname", HOST, "--port", String(port)],
    { env, stdio: ["ignore", "inherit", "inherit"] },
  );
  // Se il processo dei test termina senza passare dagli hook, il server non resta acceso.
  const arrestaAllUscita = () => server.kill();
  process.once("exit", arrestaAllUscita);
  const chiuso = once(server, "close");

  return {
    processo: server,
    async arresta() {
      process.removeListener("exit", arrestaAllUscita);
      if (server.exitCode === null && server.signalCode === null) server.kill();
      await chiuso;
    },
  };
}

/**
 * Prepara l'ambiente di un file di test di integrazione: database isolato ricavato da
 * MONGODB_URI, reset con il seed, connessione Mongoose diretta e, se richiesto, Next.js su
 * una porta libera. Restituisce l'ambiente con `chiudi()`, che arresta il server ed elimina il
 * database; se la preparazione fallisce a metà, chiude quello che ha già aperto.
 */
export async function preparaAmbienteIntegrazione({ nome, avviaServer = true }) {
  assert.ok(process.env.MONGODB_URI, "Imposta MONGODB_URI verso un MongoDB di test");

  const uri = creaUriDatabaseIsolato(process.env.MONGODB_URI, nome);
  // Anche il processo dei test usa la chiave, per le fixture cifrate dai model.
  process.env.CHIAVE_CIFRATURA = chiaveCifraturaDiTest();
  const env = { ...process.env, MONGODB_URI: uri };
  const daChiudere = [];

  async function chiudi() {
    // In ordine inverso: prima il server, poi il database.
    for (const chiusura of daChiudere.reverse()) await chiusura();
    daChiudere.length = 0;
  }

  try {
    await execFileAsync(process.execPath, ["src/db/setup/applica.mjs", "--reset"], { env });

    const connessione = await mongoose
      .createConnection(uri, { serverSelectionTimeoutMS: 10_000 })
      .asPromise();
    daChiudere.push(async () => {
      try {
        await connessione.dropDatabase();
      } finally {
        await connessione.close();
      }
    });

    let baseUrl = null;
    if (avviaServer) {
      const port = await trovaPortaLibera();
      baseUrl = `http://${HOST}:${port}`;
      const server = avviaNext(port, env);
      daChiudere.push(() => server.arresta());
      await attendiServerPronto(baseUrl, server.processo);
    }

    return { uri, env, connessione, db: connessione.db, baseUrl, chiudi };
  } catch (errore) {
    await chiudi();
    throw errore;
  }
}

/**
 * Versione per `node:test`: registra before/after a livello di file e restituisce un oggetto
 * che dopo il before contiene i campi dell'ambiente (db, baseUrl, uri, ...).
 * `prepara(ambiente)`, se presente, gira nello stesso before dopo l'avvio (es. fixture e login):
 * i before di primo livello di node:test partono insieme, quindi un secondo before non vedrebbe
 * l'ambiente pronto.
 */
export function usaAmbienteIntegrazione({ prepara, ...opzioni }) {
  const ambiente = {};
  before(async () => {
    Object.assign(ambiente, await preparaAmbienteIntegrazione(opzioni));
    await prepara?.(ambiente);
  }, { timeout: TIMEOUT_AVVIO_MS * 2 });
  after(async () => {
    await ambiente.chiudi?.();
  });
  return ambiente;
}
