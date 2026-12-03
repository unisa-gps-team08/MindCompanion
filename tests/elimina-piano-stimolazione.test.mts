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

const { PianoStimolazione, elimina } =
  await import("../src/db/models/PianoStimolazione.ts");

const ID_PAZIENTE = "665000000000000000000005";
const ID_PIANO = "665000000000000000000101";

function creaDocumentoPianoFittizio(stato: "ATTIVO" | "SOSPESO" = "ATTIVO") {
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

function creaErroreStandalone(): Error & { code: number } {
  return Object.assign(
    new Error(
      "Transaction numbers are only allowed on a replica set member or mongos",
    ),
    { code: 20 },
  );
}

// Frame RF_MD_10 — Identificativo paziente non valido: nessun accesso al database.
test("RF_MD_10 — elimina() restituisce false per id paziente non valido senza toccare il DB", async (t) => {
  const startSessionMock = t.mock.method(mongoose, "startSession", async () => {
    throw new Error("Non deve aprire sessioni per un id non valido");
  });

  const esito = await elimina("id-non-valido");

  assert.equal(esito, false);
  assert.equal(startSessionMock.mock.callCount(), 0);
});

// Frame RF_MD_10 — Transazione MongoDB (replica set): eliminazione piano + scollegamento sessioni atomici.
test("RF_MD_10 — elimina() usa transazione MongoDB quando supportata e scollega tutte le sessioni", async (t) => {
  const piano = creaDocumentoPianoFittizio("ATTIVO");
  let endSessionChiamata = false;
  const chiamateUpdate: Array<{
    filtro: unknown;
    aggiornamento: unknown;
    opzioni: unknown;
  }> = [];

  const sessioneFinta = {
    withTransaction: async (fn: () => Promise<void>) => {
      await fn();
    },
    endSession: async () => {
      endSessionChiamata = true;
    },
  };

  t.mock.method(
    mongoose,
    "startSession",
    async () =>
      sessioneFinta as unknown as Awaited<
        ReturnType<typeof mongoose.startSession>
      >,
  );
  const findOneMock = t.mock.method(
    PianoStimolazione,
    "findOne",
    () =>
      ({
        lean: async () => piano,
      }) as unknown as ReturnType<typeof PianoStimolazione.findOne>,
  );
  const deleteOneMock = t.mock.method(
    PianoStimolazione,
    "deleteOne",
    async () =>
      ({ deletedCount: 1 }) as unknown as Awaited<
        ReturnType<typeof PianoStimolazione.deleteOne>
      >,
  );
  t.mock.method(
    mongoose.connection,
    "collection",
    () =>
      ({
        updateMany: async (
          filtro: unknown,
          aggiornamento: unknown,
          opzioni: unknown,
        ) => {
          chiamateUpdate.push({ filtro, aggiornamento, opzioni });
          return { modifiedCount: 3 };
        },
      }) as unknown as ReturnType<typeof mongoose.connection.collection>,
  );

  const esito = await elimina(ID_PAZIENTE);

  assert.equal(esito, true);
  assert.equal(endSessionChiamata, true);
  assert.equal(findOneMock.mock.callCount(), 1);
  assert.equal(deleteOneMock.mock.callCount(), 1);
  assert.equal(chiamateUpdate.length, 1);
  assert.deepEqual(chiamateUpdate[0].aggiornamento, { $set: { piano: null } });
  assert.deepEqual(chiamateUpdate[0].opzioni, { session: sessioneFinta });
});

// Frame RF_MD_10 — Errore DB/rete dentro transazione: propaga l'errore per il rollback automatico senza fallback standalone.
test("RF_MD_10 — elimina() propaga errori di rete/DB in transazione senza attivare il fallback standalone", async (t) => {
  const piano = creaDocumentoPianoFittizio("ATTIVO");
  let endSessionChiamata = false;
  let chiamateFindOne = 0;

  const sessioneFinta = {
    withTransaction: async (fn: () => Promise<void>) => {
      await fn();
    },
    endSession: async () => {
      endSessionChiamata = true;
    },
  };

  t.mock.method(
    mongoose,
    "startSession",
    async () =>
      sessioneFinta as unknown as Awaited<
        ReturnType<typeof mongoose.startSession>
      >,
  );
  t.mock.method(PianoStimolazione, "findOne", () => {
    chiamateFindOne += 1;
    return {
      lean: async () => piano,
    } as unknown as ReturnType<typeof PianoStimolazione.findOne>;
  });
  t.mock.method(
    PianoStimolazione,
    "deleteOne",
    async () =>
      ({ deletedCount: 1 }) as unknown as Awaited<
        ReturnType<typeof PianoStimolazione.deleteOne>
      >,
  );
  t.mock.method(
    mongoose.connection,
    "collection",
    () =>
      ({
        updateMany: async () => {
          throw new Error("Connessione MongoDB interrotta durante updateMany");
        },
      }) as unknown as ReturnType<typeof mongoose.connection.collection>,
  );

  await assert.rejects(
    () => elimina(ID_PAZIENTE),
    /Connessione MongoDB interrotta/,
  );
  assert.equal(endSessionChiamata, true);
  // Solo la lettura in transazione: nessuna seconda lettura dal fallback standalone.
  assert.equal(chiamateFindOne, 1);
});

// Frame RF_MD_10 — Fallback standalone con successo e doppio passaggio idempotente anti-orfani.
test("RF_MD_10 — elimina() su standalone scollega le sessioni, elimina il piano ed esegue pulizia anti-orfani", async (t) => {
  const piano = creaDocumentoPianoFittizio("SOSPESO");
  const sessioneId1 = new mongoose.Types.ObjectId("665000000000000000000401");
  let updateCalls = 0;
  let bulkWriteCalls = 0;

  const sessioneFinta = {
    withTransaction: async () => {
      throw creaErroreStandalone();
    },
    endSession: async () => undefined,
  };

  t.mock.method(
    mongoose,
    "startSession",
    async () =>
      sessioneFinta as unknown as Awaited<
        ReturnType<typeof mongoose.startSession>
      >,
  );
  t.mock.method(
    PianoStimolazione,
    "findOne",
    () =>
      ({
        lean: async () => piano,
      }) as unknown as ReturnType<typeof PianoStimolazione.findOne>,
  );
  const deleteOneMock = t.mock.method(
    PianoStimolazione,
    "deleteOne",
    async () =>
      ({ deletedCount: 1 }) as unknown as Awaited<
        ReturnType<typeof PianoStimolazione.deleteOne>
      >,
  );
  t.mock.method(
    mongoose.connection,
    "collection",
    () =>
      ({
        find: () => ({
          toArray: async () => [{ _id: sessioneId1, piano: piano._id }],
        }),
        updateMany: async () => {
          updateCalls += 1;
          return { modifiedCount: 1 };
        },
        bulkWrite: async () => {
          bulkWriteCalls += 1;
          return { modifiedCount: 0 };
        },
      }) as unknown as ReturnType<typeof mongoose.connection.collection>,
  );

  const esito = await elimina(ID_PAZIENTE);

  assert.equal(esito, true);
  assert.equal(deleteOneMock.mock.callCount(), 1);
  assert.equal(updateCalls, 2);
  assert.equal(bulkWriteCalls, 0);
});

// Frame RF_MD_10 — Rollback compensativo su errore DB in deleteOne (standalone): ripristina i riferimenti piano sulle sessioni.
test("RF_MD_10 — rollback compensativo ripristina le sessioni se deleteOne fallisce su standalone", async (t) => {
  const piano = creaDocumentoPianoFittizio("ATTIVO");
  const sessioneId1 = new mongoose.Types.ObjectId("665000000000000000000401");
  const sessioneId2 = new mongoose.Types.ObjectId("665000000000000000000402");
  let operazioniRollback: unknown = null;
  let insertOneChiamata = false;

  const sessioneFinta = {
    withTransaction: async () => {
      throw creaErroreStandalone();
    },
    endSession: async () => undefined,
  };

  t.mock.method(
    mongoose,
    "startSession",
    async () =>
      sessioneFinta as unknown as Awaited<
        ReturnType<typeof mongoose.startSession>
      >,
  );
  t.mock.method(
    PianoStimolazione,
    "findOne",
    () =>
      ({
        lean: async () => piano,
      }) as unknown as ReturnType<typeof PianoStimolazione.findOne>,
  );
  t.mock.method(PianoStimolazione, "deleteOne", async () => {
    throw new Error("Errore database durante deleteOne");
  });
  t.mock.method(PianoStimolazione.collection, "insertOne", async () => {
    insertOneChiamata = true;
    return { acknowledged: true, insertedId: piano._id };
  });
  t.mock.method(
    mongoose.connection,
    "collection",
    () =>
      ({
        find: () => ({
          toArray: async () => [
            { _id: sessioneId1, piano: piano._id },
            { _id: sessioneId2, piano: piano._id },
          ],
        }),
        updateMany: async () => ({ modifiedCount: 2 }),
        bulkWrite: async (operazioni: unknown) => {
          operazioniRollback = operazioni;
          return { modifiedCount: 2 };
        },
      }) as unknown as ReturnType<typeof mongoose.connection.collection>,
  );

  await assert.rejects(
    () => elimina(ID_PAZIENTE),
    /Errore database durante deleteOne/,
  );
  assert.equal(insertOneChiamata, false);
  assert.deepEqual(operazioniRollback, [
    {
      updateOne: {
        filter: { _id: sessioneId1 },
        update: { $set: { piano: piano._id } },
      },
    },
    {
      updateOne: {
        filter: { _id: sessioneId2 },
        update: { $set: { piano: piano._id } },
      },
    },
  ]);
});

// Frame RF_MD_10 — Rollback compensativo completo se il passaggio finale anti-orfani fallisce dopo deleteOne.
test("RF_MD_10 — rollback compensativo reinserisce il piano e ripristina le sessioni se fallisce il passaggio finale", async (t) => {
  const piano = creaDocumentoPianoFittizio("ATTIVO");
  const sessioneId = new mongoose.Types.ObjectId("665000000000000000000401");
  let documentoReinserito: unknown = null;
  let bulkWriteChiamata = false;
  let updateCalls = 0;

  const sessioneFinta = {
    withTransaction: async () => {
      throw creaErroreStandalone();
    },
    endSession: async () => undefined,
  };

  t.mock.method(
    mongoose,
    "startSession",
    async () =>
      sessioneFinta as unknown as Awaited<
        ReturnType<typeof mongoose.startSession>
      >,
  );
  t.mock.method(
    PianoStimolazione,
    "findOne",
    () =>
      ({
        lean: async () => piano,
      }) as unknown as ReturnType<typeof PianoStimolazione.findOne>,
  );
  t.mock.method(
    PianoStimolazione,
    "deleteOne",
    async () =>
      ({ deletedCount: 1 }) as unknown as Awaited<
        ReturnType<typeof PianoStimolazione.deleteOne>
      >,
  );
  t.mock.method(
    PianoStimolazione.collection,
    "insertOne",
    async (doc: unknown) => {
      documentoReinserito = doc;
      return { acknowledged: true, insertedId: piano._id };
    },
  );
  t.mock.method(
    mongoose.connection,
    "collection",
    () =>
      ({
        find: () => ({
          toArray: async () => [{ _id: sessioneId, piano: piano._id }],
        }),
        updateMany: async () => {
          updateCalls += 1;
          if (updateCalls === 2) {
            throw new Error("Timeout di rete sul secondo updateMany");
          }
          return { modifiedCount: 1 };
        },
        bulkWrite: async () => {
          bulkWriteChiamata = true;
          return { modifiedCount: 1 };
        },
      }) as unknown as ReturnType<typeof mongoose.connection.collection>,
  );

  await assert.rejects(
    () => elimina(ID_PAZIENTE),
    /Timeout di rete sul secondo updateMany/,
  );
  assert.deepEqual(documentoReinserito, piano);
  assert.equal(bulkWriteChiamata, true);
});
