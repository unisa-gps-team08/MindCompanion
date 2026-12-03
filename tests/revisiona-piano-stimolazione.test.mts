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

const { PianoStimolazione, revisiona } =
  await import("../src/db/models/PianoStimolazione.ts");
const { validaParametriPiano } =
  await import("../src/lib/pianoStimolazione.ts");

const ID_PAZIENTE = "665000000000000000000005";
const ID_PIANO = "665000000000000000000101";

// Frame RF_MD_4_TF1 — Identificativo paziente non valido: nessun accesso al database.
test("RF_MD_4_TF1 — revisiona() restituisce null per id paziente non valido senza interrogare il DB", async (t) => {
  const findOneAndUpdateMock = t.mock.method(
    PianoStimolazione,
    "findOneAndUpdate",
    () => {
      throw new Error("Non deve interrogare il database per un id non valido");
    },
  );

  const esito = await revisiona("id-non-valido", 3, 12);

  assert.equal(esito, null);
  assert.equal(findOneAndUpdateMock.mock.callCount(), 0);
});

// Frame RF_MD_4_TF2 — Revisione atomica su piano ATTIVO: aggiorna parametri e dataUltimaRevisione.
test("RF_MD_4_TF2 — revisiona() aggiorna parametri e dataUltimaRevisione solo su piano ATTIVO", async (t) => {
  const dataCreazione = new Date("2026-11-02T09:00:00Z");
  const dataRevisione = new Date("2026-12-03T18:30:00Z");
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
        lean: async () => ({
          _id: new mongoose.Types.ObjectId(ID_PIANO),
          paziente: new mongoose.Types.ObjectId(ID_PAZIENTE),
          stato: "ATTIVO",
          livelloDifficolta: 4,
          numeroEsercizi: 15,
          dataCreazione,
          dataUltimaRevisione: dataRevisione,
        }),
      } as unknown as ReturnType<typeof PianoStimolazione.findOneAndUpdate>;
    },
  );

  const esito = await revisiona(ID_PAZIENTE, 4, 15);

  assert.equal(findOneAndUpdateMock.mock.callCount(), 1);
  assert.deepEqual(filtroRicevuto, {
    paziente: ID_PAZIENTE,
    stato: "ATTIVO",
  });
  const set = (aggiornamentoRicevuto as { $set: Record<string, unknown> }).$set;
  assert.equal(set.livelloDifficolta, 4);
  assert.equal(set.numeroEsercizi, 15);
  assert.ok(set.dataUltimaRevisione instanceof Date);
  assert.deepEqual(opzioniRicevute, { new: true, runValidators: true });
  assert.deepEqual(esito, {
    id: ID_PIANO,
    pazienteId: ID_PAZIENTE,
    stato: "ATTIVO",
    livelloDifficolta: 4,
    numeroEsercizi: 15,
    dataCreazione: dataCreazione.toISOString(),
    dataUltimaRevisione: dataRevisione.toISOString(),
  });
});

// Frame RF_MD_4_TF3 — Piano SOSPESO o assente: la transizione atomica restituisce null.
test("RF_MD_4_TF3 — revisiona() restituisce null se il piano è SOSPESO o assente", async (t) => {
  const findOneAndUpdateMock = t.mock.method(
    PianoStimolazione,
    "findOneAndUpdate",
    () =>
      ({
        lean: async () => null,
      }) as unknown as ReturnType<typeof PianoStimolazione.findOneAndUpdate>,
  );

  const esito = await revisiona(ID_PAZIENTE, 3, 12);

  assert.equal(esito, null);
  assert.equal(findOneAndUpdateMock.mock.callCount(), 1);
});

// Frame RF_MD_4_TF4 — Validazione parametri in revisione (UC_MD_1 10.e1): intervalli 1..5 e 5..20.
test("RF_MD_4_TF4 — validaParametriPiano accetta i limiti validi e rifiuta valori non ammessi", () => {
  assert.deepEqual(
    validaParametriPiano({ livelloDifficolta: 1, numeroEsercizi: 5 }),
    { valido: true, valori: { livelloDifficolta: 1, numeroEsercizi: 5 } },
  );
  assert.deepEqual(
    validaParametriPiano({ livelloDifficolta: "5", numeroEsercizi: "20" }),
    { valido: true, valori: { livelloDifficolta: 5, numeroEsercizi: 20 } },
  );

  const fuoriIntervallo = validaParametriPiano({
    livelloDifficolta: 6,
    numeroEsercizi: 4,
  });
  assert.equal(fuoriIntervallo.valido, false);
  assert.ok(fuoriIntervallo.errori.livelloDifficolta);
  assert.ok(fuoriIntervallo.errori.numeroEsercizi);

  const vuoti = validaParametriPiano({
    livelloDifficolta: "",
    numeroEsercizi: "",
  });
  assert.equal(vuoti.valido, false);
  assert.ok(vuoti.errori.livelloDifficolta);
  assert.ok(vuoti.errori.numeroEsercizi);
});
