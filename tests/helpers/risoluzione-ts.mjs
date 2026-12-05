import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Node 24 esegue i file .ts togliendo i tipi, ma non risolve l'alias `@/*`, gli import
// relativi senza estensione usati in src/ e gli export con nome di Mongoose (vedi
// mongoose-esm.mjs). Questo hook li risolve solo durante i test, senza loader in
// devDependencies e senza modifiche al codice applicativo.

const RADICE_SRC = fileURLToPath(new URL("../../src/", import.meta.url));
const MONGOOSE_ESM = new URL("./mongoose-esm.mjs", import.meta.url).href;

let hookRegistrato = false;

function isFile(percorso) {
  return existsSync(percorso) && statSync(percorso).isFile();
}

function trovaFileTs(base) {
  const candidati = [base, `${base}.ts`, path.join(base, "index.ts")];
  return candidati.find(isFile) ?? null;
}

function isModuloTs(url) {
  return typeof url === "string" && url.startsWith("file:") && url.endsWith(".ts");
}

/** Registra una sola volta l'hook che risolve `@/*` e gli import relativi dei file .ts. */
export function registraRisoluzioneTs() {
  if (hookRegistrato) return;
  hookRegistrato = true;

  registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier === "mongoose" && isModuloTs(context.parentURL)) {
        return nextResolve(MONGOOSE_ESM, context);
      }
      let base = null;
      if (specifier.startsWith("@/")) {
        base = path.join(RADICE_SRC, specifier.slice(2));
      } else if (specifier.startsWith(".") && isModuloTs(context.parentURL)) {
        base = fileURLToPath(new URL(specifier, context.parentURL));
      }
      const file = base ? trovaFileTs(base) : null;
      return nextResolve(file ? pathToFileURL(file).href : specifier, context);
    },
  });
}

/**
 * Importa un modulo TypeScript di src/ (es. "db/generatore/casuale"). Va usato con `await`
 * al posto di un import statico, perché l'hook vale solo per gli import successivi.
 */
export async function importaDaSrc(percorso) {
  registraRisoluzioneTs();
  const file = trovaFileTs(path.join(RADICE_SRC, percorso));
  assert.ok(file, `Modulo non trovato in src/: ${percorso}`);
  return import(pathToFileURL(file).href);
}
