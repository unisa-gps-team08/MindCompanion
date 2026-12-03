import { PESO_CALIBRAZIONE, PESO_NOVITA, PESO_VARIETA } from "./configurazione";
import { normalizza } from "./normalizza";
import { FAMIGLIE, famigliaDi } from "./registro";
import type { EsercizioGenerato, Livello, Obiettivi } from "./tipi";

// Funzione di fitness (#87): voto tra 0 e 1 da massimizzare, calcolato solo su individui che
// rispettano già i vincoli rigidi. fitness = 0,5 · C + 0,3 · N + 0,2 · V.

/** Distanza massima tra due difficoltà (da 1 a 5): normalizza la calibrazione tra 0 e 1. */
const DISTANZA_MASSIMA = 4;

export type ContestoFitness = {
  obiettivi: Obiettivi;
  /** Chiavi degli esercizi delle sessioni recenti. */
  escludi: ReadonlySet<string>;
  /** Tipi di esercizio disponibili al livello del piano. */
  tipiDisponibili: number;
  /** Se manca si usa `stimaDifficolta` della famiglia registrata. */
  stima?: (esercizio: EsercizioGenerato) => number;
};

export type ComponentiFitness = {
  calibrazione: number;
  novita: number;
  varieta: number;
  fitness: number;
};

/** Difficoltà stimata dalla famiglia, limitata a [1, 5]; il livello di generazione se non c'è famiglia. */
export function stimaConRegistro(esercizio: EsercizioGenerato): number {
  const famiglia = famigliaDi(esercizio.tipo);
  const stima = famiglia
    ? famiglia.stimaDifficolta(esercizio)
    : esercizio.livelloDifficolta;
  return Math.min(5, Math.max(1, stima));
}

/** Numero di tipi di esercizio registrati che supportano il livello. */
export function contaTipiDisponibili(livello: Livello): number {
  return new Set(
    FAMIGLIE.filter((famiglia) =>
      famiglia.livelliSupportati.includes(livello),
    ).map((famiglia) => famiglia.tipo),
  ).size;
}

/** C: 1 meno la distanza media tra difficoltà stimata e obiettivo dell'area, divisa per 4. */
function calibrazione(
  esercizi: readonly EsercizioGenerato[],
  obiettivi: Obiettivi,
  stima: (esercizio: EsercizioGenerato) => number,
): number {
  const distanze = esercizi.map((esercizio) =>
    Math.abs(
      Math.min(5, Math.max(1, stima(esercizio))) -
        obiettivi.difficolta[esercizio.area],
    ),
  );
  const media = distanze.reduce((somma, d) => somma + d, 0) / esercizi.length;
  return 1 - media / DISTANZA_MASSIMA;
}

/** N: 1 meno la quota di esercizi già visti nelle sessioni recenti. */
function novita(
  esercizi: readonly EsercizioGenerato[],
  escludi: ReadonlySet<string>,
): number {
  const giaVisti = esercizi.filter((esercizio) =>
    escludi.has(esercizio.chiave),
  ).length;
  return 1 - giaVisti / esercizi.length;
}

/** Parole distinte di opzioni ed elementi da memorizzare di un esercizio. */
function paroleEsercizio(esercizio: EsercizioGenerato): Set<string> {
  const testi = [
    ...esercizio.opzioniRisposta,
    ...(esercizio.memorizzazione?.elementi ?? []),
  ];
  return new Set(
    testi
      .flatMap((testo) => normalizza(testo).split(/[^\p{L}\p{N}']+/u))
      .filter((parola) => parola !== ""),
  );
}

/**
 * V: media di due parti. Tipi diversi presenti diviso il minimo tra n e i tipi disponibili;
 * 1 meno la quota di parole ripetute tra esercizi diversi.
 */
function varieta(
  esercizi: readonly EsercizioGenerato[],
  tipiDisponibili: number,
): number {
  const tipiPresenti = new Set(esercizi.map((esercizio) => esercizio.tipo))
    .size;
  const tipiAttesi = Math.max(1, Math.min(esercizi.length, tipiDisponibili));
  const parteTipi = Math.min(1, tipiPresenti / tipiAttesi);

  const occorrenze = new Map<string, number>();
  for (const esercizio of esercizi) {
    for (const parola of paroleEsercizio(esercizio))
      occorrenze.set(parola, (occorrenze.get(parola) ?? 0) + 1);
  }
  const ripetute = [...occorrenze.values()].filter((volte) => volte > 1).length;
  const parteParole =
    occorrenze.size === 0 ? 1 : 1 - ripetute / occorrenze.size;

  return (parteTipi + parteParole) / 2;
}

/** Le tre componenti della fitness e il voto complessivo, tutti tra 0 e 1. */
export function componentiFitness(
  esercizi: readonly EsercizioGenerato[],
  contesto: ContestoFitness,
): ComponentiFitness {
  if (esercizi.length === 0)
    return { calibrazione: 0, novita: 0, varieta: 0, fitness: 0 };
  const stima = contesto.stima ?? stimaConRegistro;
  const c = calibrazione(esercizi, contesto.obiettivi, stima);
  const n = novita(esercizi, contesto.escludi);
  const v = varieta(esercizi, contesto.tipiDisponibili);
  return {
    calibrazione: c,
    novita: n,
    varieta: v,
    fitness: PESO_CALIBRAZIONE * c + PESO_NOVITA * n + PESO_VARIETA * v,
  };
}

/** Voto della sessione candidata, tra 0 e 1. */
export function calcolaFitness(
  esercizi: readonly EsercizioGenerato[],
  contesto: ContestoFitness,
): number {
  return componentiFitness(esercizi, contesto).fitness;
}
