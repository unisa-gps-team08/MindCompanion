import assert from "node:assert/strict";
import { test } from "node:test";
import { importaDaSrc } from "../helpers/risoluzione-ts.mjs";

// Test di unità sul servizio condiviso di compilazione (src/lib/compilazioneQuestionario.ts),
// usato da RF_PZ_4 (questionario alimentare del paziente) e RF_TT_8 / RF_TT_5 (tutore).

const {
  INTERVALLO_BOZZA_AUTOMATICA_MS,
  MAX_LUNGHEZZA_RISPOSTA,
  MESSAGGIO_DATA_NON_VALIDA,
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

test("TC_TT_8.8 (src/lib) – validaRisposte e validaBozzaRisposte rifiutano date non valide nei campi data senza falsi positivi sul testo libero", () => {
  const domandeInformativo = [
    { testo: "Data della diagnosi", obbligatoria: true },
    { testo: "Diagnosi principale", obbligatoria: true },
    { testo: "Terapia raccomandata", obbligatoria: false },
    { testo: "Allergie note", obbligatoria: true, opzioni: ["Nessuna", "Farmaci"] },
  ];

  for (const dataErrata of [
    "32/13/2026",
    "29/02/2025",
    "31/04/2026",
    "00/01/2026",
    "2026-13-32",
    "01/01/0000",
    "29/02/0100",
  ]) {
    assert.deepEqual(
      validaRisposte(domandeInformativo, {
        risposte: [dataErrata, "Malattia di Alzheimer, fase lieve", "", "Nessuna"],
      }),
      {
        valido: false,
        errori: { "risposte.0": MESSAGGIO_DATA_NON_VALIDA },
      },
      `validaRisposte deve rifiutare ${dataErrata}`,
    );

    assert.deepEqual(
      validaBozzaRisposte(domandeInformativo, {
        risposte: [dataErrata, "", "", ""],
      }),
      {
        valido: false,
        errori: { "risposte.0": MESSAGGIO_DATA_NON_VALIDA },
      },
      `validaBozzaRisposte deve rifiutare ${dataErrata}`,
    );
  }

  for (const dataValida of [
    "12/03/2022",
    "29/02/2024",
    "05-06-2021",
    "2022-03-12",
    "01/01/0999",
    "15/06/0026",
    "29/02/0400",
  ]) {
    assert.deepEqual(
      validaRisposte(domandeInformativo, {
        risposte: [dataValida, "Malattia di Alzheimer, fase lieve", "", "Nessuna"],
      }),
      {
        valido: true,
        risposte: [dataValida, "Malattia di Alzheimer, fase lieve", "", "Nessuna"],
      },
      `validaRisposte deve accettare ${dataValida}`,
    );

    assert.deepEqual(
      validaBozzaRisposte(domandeInformativo, {
        risposte: [dataValida, "", "", ""],
      }),
      {
        valido: true,
        risposte: [dataValida, "", "", ""],
      },
      `validaBozzaRisposte deve accettare ${dataValida}`,
    );
  }

  // I campi di testo libero che non chiedono una data (anche se contengono "data" in una parola
  // composta come "raccomandata") non devono produrre falsi positivi.
  for (const testoSimileAData of ["32/13/2026", "1-20-2026", "10/20/2026"]) {
    assert.deepEqual(
      validaRisposte(domandeInformativo, {
        risposte: ["12/03/2022", testoSimileAData, testoSimileAData, "Nessuna"],
      }),
      {
        valido: true,
        risposte: ["12/03/2022", testoSimileAData, testoSimileAData, "Nessuna"],
      },
      `validaRisposte non deve trattare ${testoSimileAData} come data nei campi di testo libero`,
    );

    assert.deepEqual(
      validaBozzaRisposte(domandeInformativo, {
        risposte: ["", testoSimileAData, testoSimileAData, ""],
      }),
      {
        valido: true,
        risposte: ["", testoSimileAData, testoSimileAData, ""],
      },
      `validaBozzaRisposte non deve trattare ${testoSimileAData} come data nei campi di testo libero`,
    );
  }
});
