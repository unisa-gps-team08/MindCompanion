import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SIMBOLO_REGISTRATO = Symbol.for("mindcompanion.tsLoaderRegistrato");
const radice = process.cwd();

function risolviCandidato(base) {
  for (const candidato of [`${base}.ts`, path.join(base, "index.ts")]) {
    if (existsSync(candidato)) {
      return pathToFileURL(candidato).href;
    }
  }
  return null;
}

if (!globalThis[SIMBOLO_REGISTRATO]) {
  registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier.startsWith("@/")) {
        const risolto = risolviCandidato(path.join(radice, "src", specifier.slice(2)));
        if (risolto) return nextResolve(risolto, context);
      }
      if (
        (specifier.startsWith("./") || specifier.startsWith("../")) &&
        context.parentURL &&
        !path.extname(specifier)
      ) {
        const base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
        const risolto = risolviCandidato(base);
        if (risolto) return nextResolve(risolto, context);
      }
      return nextResolve(specifier, context);
    },
  });
  globalThis[SIMBOLO_REGISTRATO] = true;
}
