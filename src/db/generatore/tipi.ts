// Contratto del Generatore Esercizi (#87). Lo usano il nucleo, le famiglie (#88, #89, #90)
// e la sessione di stimolazione (#84, #102). Nessun import: il modulo è TypeScript puro.

/** Aree cognitive in cui si dividono gli esercizi. */
export const AREE_COGNITIVE = ["MEMORIA", "ATTENZIONE", "LINGUAGGIO"] as const;
export type AreaCognitiva = (typeof AREE_COGNITIVE)[number];

/** Livelli di difficoltà del piano di stimolazione (RF_MD_1: da 1 a 5). */
export const LIVELLI = [1, 2, 3, 4, 5] as const;
export type Livello = (typeof LIVELLI)[number];

/** Numero di esercizi per sessione ammesso dal piano (RF_MD_1: da 5 a 20). */
export const NUMERO_ESERCIZI_MIN = 5;
export const NUMERO_ESERCIZI_MAX = 20;

/** I 15 tipi di esercizio, cinque per area. */
export const TIPI_ESERCIZIO = [
  // Linguaggio (#88)
  "INTRUSO_SEMANTICO",
  "SINONIMO",
  "CONTRARIO",
  "COMPLETA_PROVERBIO",
  "CATEGORIA_PAROLA",
  // Attenzione (#89)
  "CONTA_SIMBOLI",
  "SEQUENZA_NUMERICA",
  "CALCOLO_QUOTIDIANO",
  "GIORNI_E_MESI",
  "CONFRONTO_CODICI",
  // Memoria (#90)
  "PAROLA_PRESENTE",
  "PAROLA_ASSENTE",
  "POSIZIONE_PAROLA",
  "ABBINAMENTO_COPPIE",
  "SEQUENZA_CIFRE",
] as const;
export type TipoEsercizio = (typeof TIPI_ESERCIZIO)[number];

/** Elementi da mostrare al paziente prima della domanda, solo per gli esercizi di Memoria. */
export type Memorizzazione = {
  elementi: readonly string[];
  secondi: number;
};

/**
 * Gene dell'algoritmo genetico: un esercizio prodotto da una famiglia.
 * `rispostaCorretta` e gli aiuti non ancora sbloccati non escono mai dal server.
 */
export type EsercizioGenerato = {
  area: AreaCognitiva;
  tipo: TipoEsercizio;
  /** Livello con cui la famiglia l'ha generato: quello del piano o uno vicino (L±1). */
  livelloDifficolta: Livello;
  /** Al massimo 15 parole e una sola azione (RNF_USA_5). */
  quesito: string;
  /** Sequenza, simboli o parola su cui lavorare, se il tipo lo prevede. */
  stimolo?: string;
  /** Presente se e solo se l'area è MEMORIA. */
  memorizzazione?: Memorizzazione;
  opzioniRisposta: readonly string[];
  /** Uguale a una sola delle opzioni (RNF_FUN_2). */
  rispostaCorretta: string;
  /** Due aiuti, dal più leggero al più esplicito (RF_PZ_6). */
  aiuti: readonly [string, string];
  /** Impronta del contenuto: riconosce lo stesso esercizio tra sessioni diverse. */
  chiave: string;
};

/**
 * Ciò che il paziente può vedere di un esercizio: niente risposta corretta, niente chiave e
 * solo gli aiuti già sbloccati. È l'unica forma con cui un esercizio esce dal server.
 */
export type EsercizioPaziente = {
  area: AreaCognitiva;
  tipo: TipoEsercizio;
  livelloDifficolta: Livello;
  quesito: string;
  stimolo?: string;
  memorizzazione?: Memorizzazione;
  opzioniRisposta: readonly string[];
  aiuti: readonly string[];
};

/** Accuratezza recente del paziente per area, da 0 a 1. Un'area senza dati vale 0,5. */
export type PrestazioniPerArea = Partial<Record<AreaCognitiva, number>>;

export type OpzioniGenerazione = {
  /** Chiavi degli esercizi delle ultime sessioni: pesano sulla novità. */
  escludi?: readonly string[];
  prestazioni?: PrestazioniPerArea;
  /** Stesso seme e stessi ingressi producono la stessa sessione. */
  seme?: number;
};

/** Generatore pseudo-casuale con seme: tutta la casualità del generatore passa da qui. */
export type Casuale = {
  /** Numero tra 0 incluso e 1 escluso. */
  numero(): number;
  /** Intero tra `min` e `max`, estremi inclusi. */
  intero(min: number, max: number): number;
  /** Un elemento a caso. */
  scegli<T>(elementi: readonly T[]): T;
  /** `quanti` elementi diversi, senza ripetizioni. */
  campiona<T>(elementi: readonly T[], quanti: number): T[];
  /** Copia mescolata (Fisher–Yates). */
  mescola<T>(elementi: readonly T[]): T[];
};

/** Interfaccia che ogni famiglia di esercizi implementa e aggiunge a `registro.ts`. */
export type FamigliaEsercizio = {
  tipo: TipoEsercizio;
  area: AreaCognitiva;
  livelliSupportati: readonly Livello[];
  /** Crea un esercizio del livello indicato. */
  genera(casuale: Casuale, livello: Livello): EsercizioGenerato;
  /**
   * Restituisce tutte le opzioni che rispondono correttamente, ricalcolate senza usare
   * `rispostaCorretta`. Un esercizio è valido solo se sono esattamente una.
   */
  risolvi(esercizio: EsercizioGenerato): string[];
  /** Difficoltà stimata da ciò che vede il paziente, da 1 a 5. */
  stimaDifficolta(esercizio: EsercizioGenerato): number;
  /** Piccola variante dello stesso tipo e livello, con chiave diversa. */
  muta(esercizio: EsercizioGenerato, casuale: Casuale): EsercizioGenerato;
};

/** Quote e difficoltà obiettivo per area, calcolate prima dell'evoluzione. */
export type Obiettivi = {
  quote: Record<AreaCognitiva, number>;
  difficolta: Record<AreaCognitiva, number>;
};

/** Sessione candidata: un individuo della popolazione. */
export type Individuo = {
  esercizi: EsercizioGenerato[];
  fitness: number;
};

/** Motivi per cui un gene viene scartato dai validatori V1–V6. */
export const MOTIVI_SCARTO = [
  "STRUTTURA",
  "LEGGIBILITA",
  "UNIVOCITA",
  "AIUTI",
  "CONTENUTO",
  "DUPLICATO",
] as const;
export type MotivoScarto = (typeof MOTIVI_SCARTO)[number];

export type StatisticheGenerazione = {
  generazioni: number;
  valutazioni: number;
  scarti: Record<MotivoScarto, number>;
  /** Fitness migliore a ogni generazione: con l'elitismo non decresce. */
  storiaFitness: number[];
  millisecondi: number;
};

export type MotivoErroreGenerazione = "PARAMETRI_NON_VALIDI" | "POPOLAZIONE_NON_VALIDA";

/** Errore del generatore: la sessione lo trasforma in una risposta 503 con "Riprova" (#102). */
export class ErroreGenerazione extends Error {
  readonly motivo: MotivoErroreGenerazione;

  constructor(motivo: MotivoErroreGenerazione, messaggio?: string) {
    super(messaggio ?? motivo);
    this.name = "ErroreGenerazione";
    this.motivo = motivo;
  }
}
