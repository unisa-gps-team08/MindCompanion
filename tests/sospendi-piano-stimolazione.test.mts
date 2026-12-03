import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import mongoose from "mongoose";

// Risolve l'alias TypeScript `@/*` -> `src/*` durante l'esecuzione diretta dei test con Node.js.
const radiceSrc = path.resolve(process.cwd(), "src");
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const candidato = path.join(radiceSrc, specifier.slice(2));
      const risolto = existsSync(`${candidato}.ts`)
        ? `${candidato}.ts`
        : existsSync(`${candidato}.tsx`)
          ? `${candidato}.tsx`
          : path.join(candidato, "index.ts");
      return nextResolve(pathToFileURL(risolto).href, context);
    }
    return nextResolve(specifier, context);
  },
});

const { PianoStimolazione, sospendi } =
  await import("../src/db/models/PianoStimolazione.ts");

const ID_PAZIENTE = "665000000000000000000005";
const ID_PIANO = "665000000000000000000101";

function creaDocumentoPianoFittizio(stato: "ATTIVO" | "SOSPESO" = "SOSPESO") {
  return {
    _id: new mongoose.Types.ObjectId(ID_PIANO),
    paziente: new mongoose.Types.ObjectId(ID_PAZIENTE),
    stato,
    livelloDifficolta: 2,
    numeroEsercizi: 10,
    dataCreazione: new Date("2026-11-02T09:00:00Z"),
    dataUltimaRevisione: null,
  };
}

// Frame RF_MD_5_TF1 — Identificativo paziente non valido: nessun accesso al database.
test("RF_MD_5_TF1 — sospendi() restituisce null per id paziente non valido senza interrogare il DB", async (t) => {
  const findOneAndUpdateMock = t.mock.method(
    PianoStimolazione,
    "findOneAndUpdate",
    () => {
      throw new Error("Non deve interrogare il database per un id non valido");
    },
  );

  const esito = await sospendi("id-non-valido");

  assert.equal(esito, null);
  assert.equal(findOneAndUpdateMock.mock.callCount(), 0);
});

// Frame RF_MD_5_TF2 — Transizione atomica ATTIVO -> SOSPESO: preserva parametri clinici e date.
test("RF_MD_5_TF2 — sospendi() porta in modo atomico un piano ATTIVO nello stato SOSPESO", async (t) => {
  const pianoAggiornato = creaDocumentoPianoFittizio("SOSPESO");
  let filtroRicevuto: unknown;
  let aggiornamentoRicevuto: unknown;
  let opzioniRicevute: unknown;

  const findOneAndUpdateMock = t.mock.method(
    PianoStimolazione,
    "findOneAndUpdate",
    (filtro: unknown, aggiornamento: unknown, opzioni: unknown) => {
      filtroRicevuto = filtro;
      aggiornamentoRicevuto = aggiornamento;
      opzioniRicevute = opzioni;
      return {
        lean: async () => pianoAggiornato,
      } as unknown as ReturnType<typeof PianoStimolazione.findOneAndUpdate>;
    },
  );

  const esito = await sospendi(ID_PAZIENTE);

  assert.equal(findOneAndUpdateMock.mock.callCount(), 1);
  assert.deepEqual(filtroRicevuto, {
    paziente: ID_PAZIENTE,
    stato: "ATTIVO",
  });
  assert.deepEqual(aggiornamentoRicevuto, { $set: { stato: "SOSPESO" } });
  assert.deepEqual(opzioniRicevute, { new: true });
  assert.deepEqual(esito, {
    id: ID_PIANO,
    pazienteId: ID_PAZIENTE,
    stato: "SOSPESO",
    livelloDifficolta: 2,
    numeroEsercizi: 10,
    dataCreazione: "2026-11-02T09:00:00.000Z",
    dataUltimaRevisione: null,
  });
});

// Frame RF_MD_5_TF3 — Piano già SOSPESO o assente: la transizione non modifica nulla e restituisce null.
test("RF_MD_5_TF3 — sospendi() restituisce null se il piano non è ATTIVO (già sospeso o assente)", async (t) => {
  const findOneAndUpdateMock = t.mock.method(
    PianoStimolazione,
    "findOneAndUpdate",
    () =>
      ({
        lean: async () => null,
      }) as unknown as ReturnType<typeof PianoStimolazione.findOneAndUpdate>,
  );

  const esito = await sospendi(ID_PAZIENTE);

  assert.equal(esito, null);
  assert.equal(findOneAndUpdateMock.mock.callCount(), 1);
});
