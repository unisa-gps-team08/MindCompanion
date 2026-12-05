import assert from "node:assert/strict";
import { test } from "node:test";
import { importaDaSrc } from "../helpers/risoluzione-ts.mjs";

// Test di unità di esempio su un modulo TypeScript del Generatore Esercizi (#130): mostra come
// importare da src/ con importaDaSrc. Gli esiti vengono dal contratto di creaCasuale:
// lo stesso seme produce sempre la stessa sequenza e il seme deve essere un intero sicuro.
const { creaCasuale } = await importaDaSrc("db/generatore/casuale");

function primiNumeri(seme, quanti) {
  const casuale = creaCasuale(seme);
  return Array.from({ length: quanti }, () => casuale.numero());
}

test("creaCasuale – lo stesso seme riproduce la stessa sequenza", () => {
  assert.deepEqual(primiNumeri(42, 10), primiNumeri(42, 10));
});

test("creaCasuale – semi diversi producono sequenze diverse", () => {
  assert.notDeepEqual(primiNumeri(42, 10), primiNumeri(43, 10));
});

test("creaCasuale – i numeri sono nell'intervallo [0, 1)", () => {
  for (const valore of primiNumeri(7, 1_000)) {
    assert.ok(valore >= 0 && valore < 1, `${valore} fuori da [0, 1)`);
  }
});

test("creaCasuale – un seme non intero viene rifiutato", () => {
  assert.throws(() => creaCasuale(1.5), RangeError);
});
