import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import {
  calcolaAndamento,
  formattaDataSessione,
  formattaFrequenzaSettimanale,
  formattaLivelloDifficolta,
  formattaStatoSessione,
  type SessionePerAndamento,
  type StatoSessione,
} from "../src/lib/andamento.ts";

type DocumentoSeedSessione = {
  _id: { $oid: string };
  data: { $date: string };
  stato: StatoSessione;
  punteggio: number | null;
  livelloDifficolta: number;
};

type FileSeedSessioni = {
  documenti: DocumentoSeedSessione[];
};

// Frame RF_MD_2 — Calcolo indicatori sulle sessioni del seed F2 (7 completate + 1 interrotta).
test("RF_MD_2 — calcolaAndamento coincide con le sessioni del seed di F2", async () => {
  const percorsoSeed = path.join(
    process.cwd(),
    "src/db/setup/seed/sessioniStimolazione.json",
  );
  const seed = JSON.parse(
    await readFile(percorsoSeed, "utf8"),
  ) as FileSeedSessioni;

  const sessioni: SessionePerAndamento[] = seed.documenti.map((doc) => ({
    id: doc._id.$oid,
    data: doc.data.$date,
    stato: doc.stato,
    punteggio: doc.punteggio,
    livelloDifficolta: doc.livelloDifficolta,
  }));

  // Riferimento fissato due giorni dopo l'ultima sessione del seed (tutte le 7 completate entro 28 giorni).
  const andamento = calcolaAndamento(
    sessioni,
    new Date("2026-12-03T12:00:00Z"),
  );

  assert.equal(andamento.numeroSessioniCompletate, 7);
  // Media di [55, 70, 80, 80, 75, 90, 90] = 540 / 7 = 77.14... -> arrotondata a 77.
  assert.equal(andamento.punteggioMedio, 77);
  // 7 sessioni completate nelle ultime 4 settimane = 1.75 -> arrotondata a 1.8.
  assert.equal(andamento.frequenzaSettimanale, 1.8);
  assert.equal(andamento.livelloAttuale, 2);
  assert.deepEqual(
    andamento.serieStorica.map((punto) => punto.punteggio),
    [55, 70, 80, 80, 75, 90, 90],
  );
  assert.equal(andamento.serieStorica.length, 7);
  // La sessione INTERROTTA (665000000000000000000407) non entra nella serie storica.
  assert.equal(
    andamento.serieStorica.some(
      (punto) => punto.sessioneId === "665000000000000000000407",
    ),
    false,
  );
});

// Frame RF_MD_2 / UC_MD_1 6.a1 — Paziente senza sessioni svolte: andamento vuoto.
test("RF_MD_2 / UC_MD_1 6.a1 — calcolaAndamento restituisce andamento vuoto senza sessioni", () => {
  const andamento = calcolaAndamento([], new Date("2026-12-03T12:00:00Z"));

  assert.deepEqual(andamento, {
    numeroSessioniCompletate: 0,
    frequenzaSettimanale: 0,
    punteggioMedio: null,
    livelloAttuale: null,
    serieStorica: [],
  });
});

// Frame RF_MD_2 — Esclusione di sessioni non completate e rispetto della finestra di 28 giorni.
test("RF_MD_2 — esclude sessioni non completate e considera la finestra di 4 settimane per la frequenza", () => {
  const riferimento = new Date("2026-12-03T12:00:00Z");
  const sessioni: SessionePerAndamento[] = [
    {
      id: "vecchia",
      data: "2026-10-15T10:00:00Z",
      stato: "COMPLETATA",
      punteggio: 60,
      livelloDifficolta: 1,
    },
    {
      id: "recente",
      data: "2026-11-29T10:00:00Z",
      stato: "COMPLETATA",
      punteggio: 80,
      livelloDifficolta: 3,
    },
    {
      id: "interrotta",
      data: "2026-12-02T10:00:00Z",
      stato: "INTERROTTA",
      punteggio: null,
      livelloDifficolta: 4,
    },
  ];

  const andamento = calcolaAndamento(sessioni, riferimento);

  assert.equal(andamento.numeroSessioniCompletate, 2);
  assert.equal(andamento.punteggioMedio, 70);
  // Solo 1 sessione completata entro i 28 giorni -> 1 / 4 = 0.25 -> arrotondata a 0.3.
  assert.equal(andamento.frequenzaSettimanale, 0.3);
  // Preferisce il livello della sessione completata più recente rispetto a quella interrotta.
  assert.equal(andamento.livelloAttuale, 3);
  assert.deepEqual(
    andamento.serieStorica.map((punto) => punto.sessioneId),
    ["vecchia", "recente"],
  );
});

// Frame RF_MD_2 / UI_MD_1 — Formattazione di livello di difficoltà, frequenza, stato e data.
test("RF_MD_2 / UI_MD_1 — formattazione indicatori e storico sessioni", () => {
  assert.equal(formattaLivelloDifficolta(1), "1 (Iniziale)");
  assert.equal(formattaLivelloDifficolta(2), "2 (Base)");
  assert.equal(formattaLivelloDifficolta(5), "5 (Esperto)");
  assert.equal(formattaLivelloDifficolta(null), "—");

  assert.equal(formattaFrequenzaSettimanale(0), "0 / settimana");
  assert.equal(formattaFrequenzaSettimanale(2), "2 / settimana");
  assert.equal(formattaFrequenzaSettimanale(1.8), "1,8 / settimana");

  assert.equal(formattaStatoSessione("COMPLETATA"), "Completata");
  assert.equal(formattaStatoSessione("INTERROTTA"), "Interrotta");
  assert.equal(formattaStatoSessione("SOSPESA"), "Sospesa");
  assert.equal(formattaStatoSessione("IN_SVOLGIMENTO"), "In svolgimento");

  assert.equal(formattaDataSessione("2026-12-01T10:00:00Z"), "01/12/2026");
});
