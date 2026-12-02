import "../support/loader-ts.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { Types } from "mongoose";

const { isCifrato } = await import("@/db/crittografia");
const { generaEserciziCalibrati } = await import("@/db/generatore");
const {
  ErroreTransizioneSessione,
  STATI_SESSIONE,
  SessioneStimolazione,
  calcolaPrestazioniDaSessioni,
  calcolaPunteggio,
  calcolaPunteggioEsercizio,
  getAiuto,
  haRispostaUnivoca,
  isEsercizioConcluso,
  tuttiEserciziConclusi,
  verificaRisposta,
} = await import("@/db/models/SessioneStimolazione");
const {
  isTransizioneConsentita,
  trovaIndicePrimoEsercizioNonConcluso,
  verificaInSvolgimento,
  verificaTransizione,
} = await import("@/db/sessioneStimolazione/cicloVita");
const { cifraPunteggio, decifraPunteggio, decifraRispostaEsercizio } = await import(
  "@/db/sessioneStimolazione/crittografiaSessione"
);
const { calcolaAndamento } = await import("@/lib/andamento");

function risposta(corretta, livelloAiuto = 0, confermata = true, rispostaData = "Test", dataOra = new Date("2026-11-20T10:00:00Z")) {
  return { rispostaData, corretta, livelloAiuto, confermata, dataOra };
}

test("F2-STATECHART: rispetta le transizioni consentite e blocca quelle non valide", () => {
  const coppieConsentite = new Set([
    "IN_SVOLGIMENTO->SOSPESA",
    "SOSPESA->IN_SVOLGIMENTO",
    "IN_SVOLGIMENTO->COMPLETATA",
    "IN_SVOLGIMENTO->INTERROTTA",
  ]);

  for (const da of STATI_SESSIONE) {
    for (const a of STATI_SESSIONE) {
      const chiave = `${da}->${a}`;
      const attesa = coppieConsentite.has(chiave);
      assert.equal(isTransizioneConsentita(da, a), attesa, `Transizione ${chiave}`);
      if (attesa) {
        assert.doesNotThrow(() => verificaTransizione(da, a, "test"));
      } else {
        assert.throws(
          () => verificaTransizione(da, a, "test"),
          (errore) => errore instanceof ErroreTransizioneSessione && errore.statoAttuale === da,
        );
      }
    }
  }

  assert.doesNotThrow(() => verificaInSvolgimento("IN_SVOLGIMENTO", "salvaAvanzamento"));
  for (const stato of ["SOSPESA", "COMPLETATA", "INTERROTTA"]) {
    assert.throws(() => verificaInSvolgimento(stato, "salvaAvanzamento"), ErroreTransizioneSessione);
  }
});

test("F2-STATECHART: determina correttamente esercizio concluso e ripresa", () => {
  assert.equal(isEsercizioConcluso([]), false);
  assert.equal(isEsercizioConcluso([risposta(true, 0, false)]), false);
  assert.equal(isEsercizioConcluso([risposta(false, 0, true)]), false);
  assert.equal(isEsercizioConcluso([risposta(false, 1, true)]), false);
  assert.equal(isEsercizioConcluso([risposta(false, 2, true)]), true);
  assert.equal(isEsercizioConcluso([risposta(true, 0, true)]), true);
  assert.equal(isEsercizioConcluso([risposta(false, 0, true), risposta(true, 1, true)]), true);

  assert.equal(tuttiEserciziConclusi([]), false);
  const misti = [
    { risposte: [risposta(true, 0, true)] },
    { risposte: [risposta(false, 0, true)] },
    { risposte: [] },
  ];
  assert.equal(tuttiEserciziConclusi(misti), false);
  assert.equal(trovaIndicePrimoEsercizioNonConcluso(misti), 1);

  const tuttiFiniti = [
    { risposte: [risposta(true, 0, true)] },
    { risposte: [risposta(false, 2, true)] },
  ];
  assert.equal(tuttiEserciziConclusi(tuttiFiniti), true);
  assert.equal(trovaIndicePrimoEsercizioNonConcluso(tuttiFiniti), -1);
});

test("F2-PUNTEGGIO: applica le regole per singolo esercizio e arrotonda la sessione", () => {
  assert.equal(calcolaPunteggioEsercizio([]), 0);
  assert.equal(calcolaPunteggioEsercizio([risposta(true, 0, false)]), 0);
  assert.equal(calcolaPunteggioEsercizio([risposta(true, 0, true)]), 1);
  assert.equal(calcolaPunteggioEsercizio([risposta(false, 0, true), risposta(true, 1, true)]), 0.5);
  assert.equal(calcolaPunteggioEsercizio([risposta(false, 0, true), risposta(false, 1, true), risposta(true, 2, true)]), 0.25);
  assert.equal(calcolaPunteggioEsercizio([risposta(false, 2, true)]), 0);

  assert.equal(calcolaPunteggio([]), 0);
  assert.equal(
    calcolaPunteggio([
      { risposte: [risposta(true, 0, true)] },
      { risposte: [risposta(true, 1, true)] },
      { risposte: [risposta(true, 2, true)] },
      { risposte: [risposta(false, 2, true)] },
      { risposte: [risposta(true, 0, true)] },
    ]),
    55,
  );
  assert.equal(
    calcolaPunteggio([
      { risposte: [risposta(true, 0, true)] },
      { risposte: [risposta(true, 0, true)] },
      { risposte: [risposta(false, 2, true)] },
    ]),
    67,
  );
});

test("F2-CRYPTO (RNF_FUN_4): cifra e decifra punteggio e risposte con getter/setter Mongoose", async () => {
  const esercizi = generaEserciziCalibrati(2, 5, { seme: 42 });
  const doc = new SessioneStimolazione({
    paziente: new Types.ObjectId("665000000000000000000005"),
    piano: new Types.ObjectId("665000000000000000000101"),
    data: new Date("2026-11-20T10:00:00Z"),
    stato: "COMPLETATA",
    punteggio: 85,
    livelloDifficolta: 2,
    esercizi: esercizi.map((es, idx) => ({
      ...es,
      risposte: [
        {
          rispostaData: `RispostaSegreta_${idx}_${es.rispostaCorretta}`,
          corretta: idx !== 3,
          livelloAiuto: idx === 1 ? 1 : 0,
          confermata: true,
          dataOra: new Date("2026-11-20T10:05:00Z"),
        },
      ],
    })),
  });

  await doc.validate();

  const rawPunteggio = doc.get("punteggio", null, { getters: false });
  assert.equal(typeof rawPunteggio, "string");
  assert.equal(isCifrato(rawPunteggio), true);
  assert.equal(rawPunteggio.includes("85"), false);
  assert.equal(doc.punteggio, 85);

  const rawRisposte0 = doc.esercizi[0].get("risposte", null, { getters: false });
  assert.equal(Array.isArray(rawRisposte0), true);
  assert.equal(isCifrato(rawRisposte0[0]), true);
  assert.equal(rawRisposte0[0].includes("RispostaSegreta_0"), false);

  const decifrate0 = doc.esercizi[0].risposte;
  assert.equal(decifrate0[0].rispostaData, `RispostaSegreta_0_${esercizi[0].rispostaCorretta}`);
  assert.equal(decifrate0[0].corretta, true);
  assert.equal(decifrate0[0].livelloAiuto, 0);
  assert.equal(decifrate0[0].confermata, true);
  assert.ok(decifrate0[0].dataOra instanceof Date);

  // Verifica metodo d'istanza calcolaPunteggio su risposte cifrate (1 + 0.5 + 1 + 0 + 1 = 3.5 / 5 = 70)
  assert.equal(doc.calcolaPunteggio(), 70);

  // Riassegnazione integrale dell'array mantiene la cifratura su tutti gli elementi
  doc.esercizi[0].set("risposte", [
    ...decifrate0,
    risposta(true, 1, true, "NuovaRispostaSegreta"),
  ]);
  const rawDopo = doc.esercizi[0].get("risposte", null, { getters: false });
  assert.equal(rawDopo.length, 2);
  assert.equal(rawDopo.every(isCifrato), true);
  assert.equal(doc.esercizi[0].risposte[1].rispostaData, "NuovaRispostaSegreta");

  // Valori null e rifiuto di plaintext
  assert.equal(cifraPunteggio(null), null);
  assert.equal(decifraPunteggio(null), null);
  assert.throws(() => decifraPunteggio("85"), /non cifrato/i);
  assert.throws(() => decifraRispostaEsercizio('{"rispostaData":"inChiaro"}'), /non cifrato/i);
});

test("F2-PRESTAZIONI: calcola quota al primo tentativo per area e usa 0.5 di default", () => {
  const prestazioni = calcolaPrestazioniDaSessioni([
    {
      esercizi: [
        { area: "MEMORIA", risposte: [risposta(true, 0, true)] },
        { area: "MEMORIA", risposte: [risposta(false, 0, true), risposta(true, 1, true)] },
        { area: "ATTENZIONE", risposte: [risposta(false, 2, true)] },
        { area: "ATTENZIONE", risposte: [risposta(true, 0, true)] },
        { area: "ATTENZIONE", risposte: [risposta(true, 0, true)] },
        { area: "ATTENZIONE", risposte: [risposta(true, 0, false)] },
      ],
    },
  ]);

  assert.equal(prestazioni.MEMORIA, 0.5);
  assert.equal(prestazioni.ATTENZIONE, 0.5);
  assert.equal(prestazioni.LINGUAGGIO, 0.5);

  const soloLinguaggio = calcolaPrestazioniDaSessioni([
    {
      esercizi: [
        { area: "LINGUAGGIO", risposte: [risposta(true, 0, true)] },
        { area: "LINGUAGGIO", risposte: [risposta(true, 0, true)] },
        { area: "LINGUAGGIO", risposte: [risposta(true, 2, true)] },
        { area: "LINGUAGGIO", risposte: [risposta(true, 0, true)] },
      ],
    },
  ]);
  assert.equal(soloLinguaggio.LINGUAGGIO, 0.75);
  assert.equal(soloLinguaggio.MEMORIA, 0.5);
  assert.equal(soloLinguaggio.ATTENZIONE, 0.5);
});

test("F2-ESERCIZIO: delega verificaRisposta, getAiuto e haRispostaUnivoca al Generatore #87", () => {
  const esercizi = generaEserciziCalibrati(2, 5, { seme: 77 });
  const doc = new SessioneStimolazione({
    paziente: new Types.ObjectId("665000000000000000000005"),
    data: new Date("2026-11-20T10:00:00Z"),
    stato: "IN_SVOLGIMENTO",
    livelloDifficolta: 2,
    esercizi,
  });

  esercizi.forEach((es, idx) => {
    const subdoc = doc.esercizi[idx];
    assert.equal(haRispostaUnivoca(es), true);
    assert.equal(subdoc.haRispostaUnivoca(), true);

    assert.equal(verificaRisposta(es, `  ${es.rispostaCorretta.toUpperCase()}  `), true);
    assert.equal(subdoc.verificaRisposta(es.rispostaCorretta.toLowerCase()), true);
    const errata = es.opzioniRisposta.find((o) => o !== es.rispostaCorretta);
    assert.ok(errata);
    assert.equal(subdoc.verificaRisposta(errata), false);

    assert.equal(getAiuto(es, 1), es.aiuti[0]);
    assert.equal(getAiuto(es, 2), es.aiuti[1]);
    assert.equal(getAiuto(es, 0), undefined);
    assert.equal(getAiuto(es, 3), undefined);
    assert.equal(subdoc.getAiuto(1), es.aiuti[0]);
    assert.equal(subdoc.getAiuto(2), es.aiuti[1]);
    assert.equal(subdoc.getAiuto(0), undefined);
  });
});

test("F2-ANDAMENTO: calcolaAndamento è puro, non importa @/db/ e aggrega correttamente", () => {
  const sorgenteAndamento = readFileSync(path.join(process.cwd(), "src/lib/andamento.ts"), "utf8");
  assert.equal(/(?:from|import)\s+["']@\/db\b/.test(sorgenteAndamento), false);

  const vuoto = calcolaAndamento([]);
  assert.deepEqual(vuoto, {
    numeroSessioniCompletate: 0,
    frequenzaSettimanale: 0,
    punteggioMedio: null,
    livelloAttuale: null,
    serieStorica: [],
  });

  const soloNonCompletate = calcolaAndamento([
    { id: "s1", data: "2026-11-20T10:00:00Z", stato: "INTERROTTA", punteggio: null, livelloDifficolta: 3 },
  ]);
  assert.equal(soloNonCompletate.numeroSessioniCompletate, 0);
  assert.equal(soloNonCompletate.punteggioMedio, null);
  assert.equal(soloNonCompletate.livelloAttuale, 3);
  assert.deepEqual(soloNonCompletate.serieStorica, []);

  const riferimento = new Date("2026-12-02T12:00:00Z");
  const risultato = calcolaAndamento(
    [
      { id: "s4", data: "2026-12-01T10:00:00Z", stato: "COMPLETATA", punteggio: 90, livelloDifficolta: 3 },
      { id: "s2", data: "2026-11-15T10:00:00Z", stato: "COMPLETATA", punteggio: 70, livelloDifficolta: 2 },
      { id: "s3", data: "2026-11-25T10:00:00Z", stato: "INTERROTTA", punteggio: null, livelloDifficolta: 4 },
      { id: "s1", data: "2026-10-15T10:00:00Z", stato: "COMPLETATA", punteggio: 60, livelloDifficolta: 1 },
    ],
    riferimento,
  );

  assert.equal(risultato.numeroSessioniCompletate, 3);
  // 2 sessioni completate negli ultimi 28 giorni (s2 e s4) => 2 / 4 = 0.5 sessioni/settimana
  assert.equal(risultato.frequenzaSettimanale, 0.5);
  // Media di 60, 70, 90 = 73.33 -> 73
  assert.equal(risultato.punteggioMedio, 73);
  assert.equal(risultato.livelloAttuale, 3);
  assert.deepEqual(
    risultato.serieStorica.map((p) => p.sessioneId),
    ["s1", "s2", "s4"],
  );
  assert.deepEqual(
    risultato.serieStorica.map((p) => p.punteggio),
    [60, 70, 90],
  );
});
