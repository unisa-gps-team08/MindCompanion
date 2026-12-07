import assert from "node:assert/strict";
import { test } from "node:test";
import { importaDaSrc } from "../helpers/risoluzione-ts.mjs";

// Test di unità sul servizio condiviso di compilazione (src/lib/compilazioneQuestionario.ts),
// usato da RF_PZ_4 (questionario alimentare del paziente) e RF_TT_8 / RF_TT_5 (tutore).

const {
  INTERVALLO_BOZZA_AUTOMATICA_MS,
  MAX_LUNGHEZZA_RISPOSTA,
  MESSAGGIO_GIA_COMPLETATO,
  risposteVuote,
  validaBozzaRisposte,
  validaRisposte,
} = await importaDaSrc("lib/compilazioneQuestionario");

const DOMANDE = [
  { testo: "Quanti pasti consumi al giorno?", obbligatoria: true },
  { testo: "Hai allergie o intolleranze alimentari?", obbligatoria: true, opzioni: ["Sì", "No"] },
  { testo: "Note aggiuntive", obbligatoria: false },
];

test("TC_PZ_4 (src/lib) – costanti condivise e risposteVuote allineate alle domande", () => {
  assert.equal(MAX_LUNGHEZZA_RISPOSTA, 2000);
  assert.equal(INTERVALLO_BOZZA_AUTOMATICA_MS, 30_000);
  assert.equal(MESSAGGIO_GIA_COMPLETATO, "Il questionario è già stato completato.");
  assert.deepEqual(risposteVuote(DOMANDE), ["", "", ""]);
});

test("TC_PZ_4.3 (src/lib) – validaBozzaRisposte accetta campi obbligatori vuoti, fa trim e valida il formato", () => {
  const bozzaParziale = validaBozzaRisposte(DOMANDE, {
    risposte: ["  3 pasti al giorno  ", "", "   "],
  });
  assert.deepEqual(bozzaParziale, {
    valido: true,
    risposte: ["3 pasti al giorno", "", ""],
  });

  const opzioneNonPrevista = validaBozzaRisposte(DOMANDE, {
    risposte: ["3 pasti", "Forse", ""],
  });
  assert.deepEqual(opzioneNonPrevista, {
    valido: false,
    errori: { "risposte.1": "Scegli una delle opzioni indicate." },
  });

  const oltreLimite = validaBozzaRisposte(DOMANDE, {
    risposte: ["a".repeat(MAX_LUNGHEZZA_RISPOSTA + 1), "", ""],
  });
  assert.deepEqual(oltreLimite, {
    valido: false,
    errori: { "risposte.0": `Scrivi al massimo ${MAX_LUNGHEZZA_RISPOSTA} caratteri.` },
  });

  for (const payloadNonValido of [null, {}, { risposte: ["uno"] }, { risposte: [123, "Sì", ""] }]) {
    assert.deepEqual(validaBozzaRisposte(DOMANDE, payloadNonValido), {
      valido: false,
      errori: { risposte: "Le risposte non corrispondono alle domande del questionario." },
    });
  }
});

test("TC_PZ_4.2 (src/lib) – validaRisposte rifiuta obbligatori vuoti e formati non validi con messaggi non punitivi", () => {
  const obbligatoriVuoti = validaRisposte(DOMANDE, {
    risposte: ["   ", "", "Nessuna nota"],
  });
  assert.deepEqual(obbligatoriVuoti, {
    valido: false,
    errori: {
      "risposte.0": "Questa risposta è obbligatoria.",
      "risposte.1": "Scegli una risposta.",
    },
  });

  const formatoNonValido = validaRisposte(DOMANDE, {
    risposte: ["x".repeat(MAX_LUNGHEZZA_RISPOSTA + 1), "Altro", ""],
  });
  assert.deepEqual(formatoNonValido, {
    valido: false,
    errori: {
      "risposte.0": `Scrivi al massimo ${MAX_LUNGHEZZA_RISPOSTA} caratteri.`,
      "risposte.1": "Scegli una delle opzioni indicate.",
    },
  });

  assert.deepEqual(validaRisposte(DOMANDE, { risposte: ["solo una"] }), {
    valido: false,
    errori: { risposte: "Le risposte non corrispondono alle domande del questionario." },
  });
});

test("TC_PZ_4.4 (src/lib) – validaRisposte accetta obbligatori validi, facoltativi vuoti e limite 2000 caratteri", () => {
  const esito = validaRisposte(DOMANDE, {
    risposte: ["  3 pasti principali  ", "Sì", ""],
  });
  assert.deepEqual(esito, {
    valido: true,
    risposte: ["3 pasti principali", "Sì", ""],
  });

  const alLimite = validaRisposte(DOMANDE, {
    risposte: ["a".repeat(MAX_LUNGHEZZA_RISPOSTA), "No", "b".repeat(MAX_LUNGHEZZA_RISPOSTA)],
  });
  assert.equal(alLimite.valido, true);
});
