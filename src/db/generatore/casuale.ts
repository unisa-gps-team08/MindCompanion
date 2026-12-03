import type { Casuale } from "./tipi";

// Mulberry32: 32 bit di stato e nessuna dipendenza. Non è crittografico, e non serve che lo
// sia: serve che la stessa sessione si possa riprodurre dal suo seme, nei test e nei controlli.
// Il seme di produzione arriva da node:crypto (#87, G1.4).

function controllaIntero(valore: number, nome: string): void {
  // isSafeInteger e non isInteger: oltre 2^53 i calcoli su interi perdono precisione.
  if (!Number.isSafeInteger(valore)) {
    throw new RangeError(`${nome} deve essere un numero intero sicuro.`);
  }
}

/**
 * Crea un generatore pseudo-casuale a partire da un seme intero.
 * Lo stesso seme produce sempre la stessa sequenza.
 */
export function creaCasuale(seme: number): Casuale {
  controllaIntero(seme, "Il seme");
  let stato = seme >>> 0;

  function numero(): number {
    stato = (stato + 0x6d2b79f5) | 0;
    let t = Math.imul(stato ^ (stato >>> 15), 1 | stato);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function intero(min: number, max: number): number {
    controllaIntero(min, "Il minimo");
    controllaIntero(max, "Il massimo");
    if (min > max)
      throw new RangeError("Il minimo non può superare il massimo.");
    return min + Math.floor(numero() * (max - min + 1));
  }

  function scegli<T>(elementi: readonly T[]): T {
    if (elementi.length === 0)
      throw new RangeError("Non si può scegliere da un elenco vuoto.");
    return elementi[intero(0, elementi.length - 1)];
  }

  // Fisher–Yates parziale: mescola solo le prime `quanti` posizioni.
  function campiona<T>(elementi: readonly T[], quanti: number): T[] {
    controllaIntero(quanti, "Il numero di elementi");
    if (quanti < 0 || quanti > elementi.length) {
      throw new RangeError("Il numero di elementi da campionare non è valido.");
    }
    const copia = [...elementi];
    for (let i = 0; i < quanti; i++) {
      const j = intero(i, copia.length - 1);
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia.slice(0, quanti);
  }

  function mescola<T>(elementi: readonly T[]): T[] {
    return campiona(elementi, elementi.length);
  }

  return { numero, intero, scegli, campiona, mescola };
}
