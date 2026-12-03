import type { Livello } from "./tipi";

// Parametri del Generatore Esercizi (#87). Le famiglie leggono i valori per livello solo da qui,
// così la calibrazione si tara in un punto solo.

export type DistanzaCategorie =
  "AREE_DIVERSE" | "SORELLE" | "SORELLE_INSIDIOSE";

export type ParametriLivello = {
  /** Nome mostrato al paziente, es. "2 (Base)" nel mockup UI_PZ_1. */
  nome: string;
  opzioni: number;
  /** Familiarità massima delle parole: 1 = comunissima. */
  familiaritaMassima: 1 | 2 | 3;
  distanzaCategorie: DistanzaCategorie;
  elementiDaMemorizzare: number;
  secondiMemorizzazione: number;
  simboliDaContare: number;
  /** Caratteri dei codici di CONFRONTO_CODICI (#89). */
  caratteriCodice: number;
  numeri: {
    min: number;
    max: number;
    operazioni: 1 | 2;
    euro: boolean;
    centesimi: boolean;
  };
};

export const PARAMETRI_LIVELLO: Readonly<Record<Livello, ParametriLivello>> = {
  1: {
    nome: "Iniziale",
    opzioni: 3,
    familiaritaMassima: 1,
    distanzaCategorie: "AREE_DIVERSE",
    elementiDaMemorizzare: 3,
    secondiMemorizzazione: 12,
    simboliDaContare: 8,
    caratteriCodice: 3,
    numeri: { min: 1, max: 10, operazioni: 1, euro: false, centesimi: false },
  },
  2: {
    nome: "Base",
    opzioni: 4,
    familiaritaMassima: 1,
    distanzaCategorie: "AREE_DIVERSE",
    elementiDaMemorizzare: 4,
    secondiMemorizzazione: 14,
    simboliDaContare: 10,
    caratteriCodice: 4,
    numeri: { min: 1, max: 20, operazioni: 1, euro: false, centesimi: false },
  },
  3: {
    nome: "Intermedio",
    opzioni: 4,
    familiaritaMassima: 2,
    distanzaCategorie: "SORELLE",
    elementiDaMemorizzare: 5,
    secondiMemorizzazione: 15,
    simboliDaContare: 12,
    caratteriCodice: 5,
    numeri: { min: 1, max: 50, operazioni: 1, euro: true, centesimi: false },
  },
  4: {
    nome: "Avanzato",
    opzioni: 4,
    familiaritaMassima: 3,
    distanzaCategorie: "SORELLE",
    elementiDaMemorizzare: 6,
    secondiMemorizzazione: 15,
    simboliDaContare: 15,
    caratteriCodice: 6,
    numeri: { min: 1, max: 100, operazioni: 2, euro: false, centesimi: false },
  },
  5: {
    nome: "Esperto",
    opzioni: 5,
    familiaritaMassima: 3,
    distanzaCategorie: "SORELLE_INSIDIOSE",
    elementiDaMemorizzare: 7,
    secondiMemorizzazione: 14,
    simboliDaContare: 18,
    caratteriCodice: 7,
    numeri: { min: 1, max: 100, operazioni: 1, euro: true, centesimi: true },
  },
};

/** Nome del livello come nel mockup UI_PZ_1, es. "2 (Base)". */
export function nomeLivello(livello: Livello): string {
  return `${livello} (${PARAMETRI_LIVELLO[livello].nome})`;
}

// Algoritmo genetico
export const DIMENSIONE_POPOLAZIONE = 30;
export const GENERAZIONI_MAX = 40;
export const GENERAZIONI_SENZA_MIGLIORAMENTO = 8;
export const DIMENSIONE_TORNEO = 3;
export const ELITE = 2;
export const PROBABILITA_CROSSOVER = 0.8;
/** Il resto delle mutazioni rigenera il gene con un'altra famiglia della stessa area. */
export const QUOTA_MUTAZIONE_FAMIGLIA = 0.5;
/** Probabilità di generare un gene a L−1 e, separatamente, a L+1. */
export const PROBABILITA_LIVELLO_VICINO = 0.25;
export const MAX_TENTATIVI_GENE = 25;
/** Tetto della generazione: molto sotto i 15 s di RNF_PRE_1. */
export const TEMPO_MAX_GENERAZIONE_MS = 2000;

// Pesi della fitness: la somma è 1, così la fitness resta tra 0 e 1.
export const PESO_CALIBRAZIONE = 0.5;
export const PESO_NOVITA = 0.3;
export const PESO_VARIETA = 0.2;

// Leggibilità (RNF_USA_3, RNF_USA_5, RNF_USA_6)
export const MAX_PAROLE_QUESITO = 15;
export const MAX_CARATTERI_OPZIONE = 30;
export const MAX_CARATTERI_STIMOLO = 120;
export const MAX_PAROLE_AIUTO = 25;

// Memorizzazione (validatore V1)
export const MIN_ELEMENTI_MEMORIZZAZIONE = 1;
export const MAX_ELEMENTI_MEMORIZZAZIONE = 7;
export const MIN_SECONDI_MEMORIZZAZIONE = 3;
export const MAX_SECONDI_MEMORIZZAZIONE = 30;
