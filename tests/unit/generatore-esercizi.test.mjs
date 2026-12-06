import assert from "node:assert/strict";
import { test } from "node:test";
import { importaDaSrc } from "../helpers/risoluzione-ts.mjs";

const {
  ErroreGenerazione,
  generaEserciziCalibrati,
  getAiuto,
  haRispostaUnivoca,
  validaUnivocita,
  verificaRisposta,
  vistaPaziente,
} = await importaDaSrc("db/generatore/index");

const { validaEsercizio } = await importaDaSrc("db/generatore/validatori");
const { famigliaDi } = await importaDaSrc("db/generatore/registro");
const { AREE_COGNITIVE } = await importaDaSrc("db/generatore/tipi");

test("TC_PZ_1.2 (PS2, VG1) – validaEsercizio e validaUnivocita scartano esercizi non validi o senza risposta univoca", () => {
  // Partiamo da un esercizio reale generato dal sistema per avere una famiglia registrata valida
  const [valido] = generaEserciziCalibrati(2, 5, { seme: 42 });
  const famiglia = famigliaDi(valido.tipo);
  assert.ok(famiglia !== undefined);

  assert.deepEqual(validaEsercizio(valido, famiglia), { valido: true });
  assert.equal(validaUnivocita(valido), true);
  assert.equal(haRispostaUnivoca(valido), true);

  // 1. Zero risposte esatte (rispostaCorretta fuori dalle opzioni)
  const zeroEsatte = {
    ...valido,
    rispostaCorretta: "RISPOSTA_INESISTENTE_XYZ",
  };
  assert.deepEqual(validaEsercizio(zeroEsatte, famiglia), {
    valido: false,
    motivo: "UNIVOCITA",
  });
  assert.equal(validaUnivocita(zeroEsatte), false);

  // 2. Due risposte esatte (rispostaCorretta duplicata in opzioniRisposta)
  const dueEsatte = {
    ...valido,
    opzioniRisposta: [
      valido.rispostaCorretta,
      valido.rispostaCorretta,
      ...valido.opzioniRisposta.slice(2),
    ],
  };
  assert.deepEqual(validaEsercizio(dueEsatte, famiglia), {
    valido: false,
    motivo: "UNIVOCITA",
  });
  assert.equal(validaUnivocita(dueEsatte), false);

  // 3. Opzioni duplicate (distrattore ripetuto)
  const opzioneErrata = valido.opzioniRisposta.find(
    (op) => op !== valido.rispostaCorretta,
  );
  assert.ok(opzioneErrata !== undefined);
  const opzioniDuplicate = {
    ...valido,
    opzioniRisposta: [
      valido.rispostaCorretta,
      opzioneErrata,
      opzioneErrata,
      ...valido.opzioniRisposta.slice(3),
    ],
  };
  assert.deepEqual(validaEsercizio(opzioniDuplicate, famiglia), {
    valido: false,
    motivo: "UNIVOCITA",
  });

  // 4. Risposta corretta vuota / solo spazi
  const rispostaVuota = {
    ...valido,
    rispostaCorretta: "   ",
  };
  assert.deepEqual(validaEsercizio(rispostaVuota, famiglia), {
    valido: false,
    motivo: "UNIVOCITA",
  });
  assert.equal(validaUnivocita(rispostaVuota), false);
});

test("TC_PZ_1.2 (PS2, VG2) – proprietà: ogni esercizio generato ha risposta univoca e nessun duplicato nella sessione", () => {
  const semi = [1, 7, 42, 123, 999, 2026];
  const livelli = [1, 2, 3, 4, 5];

  for (const seme of semi) {
    for (const livello of livelli) {
      const esercizi = generaEserciziCalibrati(livello, 10, { seme });
      const chiaviViste = new Set();

      for (const ex of esercizi) {
        const famiglia = famigliaDi(ex.tipo);
        assert.ok(famiglia !== undefined, `Famiglia mancante per tipo: ${ex.tipo}`);
        assert.ok(AREE_COGNITIVE.includes(ex.area), `Area non valida: ${ex.area}`);
        assert.equal(haRispostaUnivoca(ex), true);
        assert.deepEqual(validaEsercizio(ex, famiglia), { valido: true });
        assert.equal(chiaviViste.has(ex.chiave), false, `Chiave duplicata: ${ex.chiave}`);
        chiaviViste.add(ex.chiave);
      }
    }
  }
});

test("TC_PZ_1.2 – stesso seme e stessi parametri riproducono la stessa sessione", () => {
  const sessione1 = generaEserciziCalibrati(3, 12, { seme: 12345 });
  const sessione2 = generaEserciziCalibrati(3, 12, { seme: 12345 });

  assert.deepEqual(sessione1, sessione2);
});

test("TC_PZ_1.2 – parametri fuori dominio sollevano ErroreGenerazione con motivo PARAMETRI_NON_VALIDI", () => {
  const casiInvalidi = [
    () => generaEserciziCalibrati(0, 10, { seme: 1 }),
    () => generaEserciziCalibrati(6, 10, { seme: 1 }),
    () => generaEserciziCalibrati(2.5, 10, { seme: 1 }),
    () => generaEserciziCalibrati(3, 4, { seme: 1 }),
    () => generaEserciziCalibrati(3, 21, { seme: 1 }),
    () => generaEserciziCalibrati(3, 10, { seme: 1.5 }),
  ];

  for (const esegui of casiInvalidi) {
    assert.throws(esegui, (err) => {
      assert.ok(err instanceof ErroreGenerazione);
      assert.equal(err.motivo, "PARAMETRI_NON_VALIDI");
      return true;
    });
  }
});

test("TC_PZ_1.2 – numero esercizi uguale a quello richiesto e aree bilanciate secondo le quote", () => {
  const numeroRichiesto = 15;
  const esercizi = generaEserciziCalibrati(2, numeroRichiesto, { seme: 777 });

  assert.equal(esercizi.length, numeroRichiesto);

  const conteggioPerArea = new Map();
  for (const area of AREE_COGNITIVE) {
    conteggioPerArea.set(area, 0);
  }
  for (const ex of esercizi) {
    conteggioPerArea.set(ex.area, (conteggioPerArea.get(ex.area) ?? 0) + 1);
  }

  for (const area of AREE_COGNITIVE) {
    assert.equal(conteggioPerArea.get(area), 5, `Area ${area} non bilanciata`);
  }
});

test("TC_PZ_1.4 / TC_PZ_1.5 – verificaRisposta, getAiuto (max 2 livelli) e vistaPaziente senza leak", () => {
  const [esercizio] = generaEserciziCalibrati(2, 5, { seme: 101 });

  // verificaRisposta riconosce la risposta corretta (anche con spazi/maiuscole) e rifiuta le errate
  assert.equal(verificaRisposta(esercizio, esercizio.rispostaCorretta), true);
  assert.equal(verificaRisposta(esercizio, `  ${esercizio.rispostaCorretta.toUpperCase()}  `), true);
  const rispostaErrata = esercizio.opzioniRisposta.find(
    (op) => op !== esercizio.rispostaCorretta,
  );
  assert.ok(rispostaErrata !== undefined);
  assert.equal(verificaRisposta(esercizio, rispostaErrata), false);

  // getAiuto restituisce l'aiuto 1 e 2 e undefined oltre il 2 (e per <= 0)
  const aiuto1 = getAiuto(esercizio, 1);
  const aiuto2 = getAiuto(esercizio, 2);
  assert.equal(typeof aiuto1, "string");
  assert.ok(aiuto1.length > 0);
  assert.equal(typeof aiuto2, "string");
  assert.ok(aiuto2.length > 0);
  assert.equal(getAiuto(esercizio, 0), undefined);
  assert.equal(getAiuto(esercizio, 3), undefined);

  // vistaPaziente(0): mai rispostaCorretta né aiuti sbloccati
  const vista0 = vistaPaziente(esercizio, 0);
  assert.equal("rispostaCorretta" in vista0, false);
  assert.deepEqual(vista0.aiuti, []);

  // vistaPaziente(1): solo il primo aiuto, mai il secondo né rispostaCorretta
  const vista1 = vistaPaziente(esercizio, 1);
  assert.equal("rispostaCorretta" in vista1, false);
  assert.deepEqual(vista1.aiuti, [aiuto1]);

  // vistaPaziente(2) e oltre (es. 5): al massimo 2 aiuti, mai rispostaCorretta
  const vista2 = vistaPaziente(esercizio, 5);
  assert.equal("rispostaCorretta" in vista2, false);
  assert.deepEqual(vista2.aiuti, [aiuto1, aiuto2]);
});

test("TC_PZ_1.2 (RNF_FUN_2) – la generazione di 20 esercizi rispetta il limite temporale di 2s", () => {
  const inizio = performance.now();
  const esercizi = generaEserciziCalibrati(5, 20, { seme: 9999 });
  const durataMs = performance.now() - inizio;

  assert.equal(esercizi.length, 20);
  assert.ok(durataMs < 2000, `Generazione troppo lenta: ${durataMs.toFixed(1)} ms`);
});