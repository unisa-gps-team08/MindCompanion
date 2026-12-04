// Tipi e calcolo dell'andamento del paziente condivisi tra Model, Controller e View.
// Questo modulo non importa nulla da @/db/ per rispettare l'architettura stratificata chiusa.

import type { PianoStimolazioneDettaglio } from "./pianoStimolazione";

export const STATI_SESSIONE = [
  "IN_SVOLGIMENTO",
  "SOSPESA",
  "COMPLETATA",
  "INTERROTTA",
] as const;
export type StatoSessione = (typeof STATI_SESSIONE)[number];

/** Proiezione minima di una sessione necessaria a calcolare l'andamento (RF_PZ_2, RF_MD_2, RF_TT_2). */
export type SessionePerAndamento = {
  id?: string;
  data: Date | string;
  stato: StatoSessione;
  punteggio: number | null;
  livelloDifficolta: number;
};

/** Punto cronologico della serie storica dei punteggi. */
export type PuntoSerieAndamento = {
  sessioneId?: string;
  data: string;
  punteggio: number;
  livelloDifficolta: number;
};

/** Indicatori aggregati dell'andamento di un paziente sulle sessioni svolte. */
export type AndamentoPaziente = {
  numeroSessioniCompletate: number;
  frequenzaSettimanale: number;
  punteggioMedio: number | null;
  livelloAttuale: number | null;
  serieStorica: PuntoSerieAndamento[];
};

/** Dati anagrafici minimi del paziente mostrati nella vista di andamento. */
export type PazienteAndamento = {
  id: string;
  nome: string;
  cognome: string;
  codiceFiscale: string;
};

/** Riepilogo di una sessione per lo storico (senza quesiti, soluzioni o risposte). */
export type SessioneAndamento = {
  id: string;
  data: string;
  stato: StatoSessione;
  punteggio: number | null;
  livelloDifficolta: number;
  eserciziSvolti: number;
  eserciziTotali: number;
};

/** Payload restituito dall'endpoint di andamento del paziente (RF_MD_2, RF_TT_2). */
export type RispostaAndamentoPaziente = {
  paziente: PazienteAndamento;
  piano: PianoStimolazioneDettaglio | null;
  andamento: AndamentoPaziente;
  sessioni: SessioneAndamento[];
};

/** Esito di un esercizio nel dettaglio di una sessione (RF_PZ_2): giusto, sbagliato o mai risposto. */
export type EsitoEsercizioSessione = "CORRETTA" | "ERRATA" | "NON_SVOLTO";

/** Esercizio nel dettaglio di sessione: mai soluzione, chiave o aiuti, solo ciò che il paziente ha dato. */
export type EsercizioDettaglioSessione = {
  id: string;
  quesito: string;
  stimolo?: string;
  esito: EsitoEsercizioSessione;
  /** Ultima risposta confermata dal paziente, oppure `null` se non ne ha date. */
  rispostaData: string | null;
  /** Numero di risposte confermate (1 = corretta al primo tentativo). */
  tentativi: number;
};

/** Payload di `GET /api/patient/sessions/[id]` (RF_PZ_2). */
export type RispostaDettaglioSessione = {
  sessione: SessioneAndamento;
  esercizi: EsercizioDettaglioSessione[];
};

/** Payload di `GET /api/patient/progress` (RF_PZ_2): il paziente vede solo i propri dati. */
export type RispostaAndamentoPersonale = Pick<
  RispostaAndamentoPaziente,
  "andamento" | "sessioni"
>;

const ETICHETTE_ESITO_ESERCIZIO: Readonly<
  Record<EsitoEsercizioSessione, string>
> = {
  CORRETTA: "Risposta giusta",
  ERRATA: "Risposta sbagliata",
  NON_SVOLTO: "Non svolto",
};

/** Etichetta leggibile dell'esito di un esercizio. */
export function formattaEsitoEsercizio(esito: EsitoEsercizioSessione): string {
  return ETICHETTE_ESITO_ESERCIZIO[esito];
}

// Allineati a PARAMETRI_LIVELLO del Generatore Esercizi, replicati qui per non importare @/db nella View.
const NOMI_LIVELLO: Readonly<Record<number, string>> = {
  1: "Iniziale",
  2: "Base",
  3: "Intermedio",
  4: "Avanzato",
  5: "Esperto",
};

const ETICHETTE_STATO_SESSIONE: Readonly<Record<StatoSessione, string>> = {
  COMPLETATA: "Completata",
  INTERROTTA: "Interrotta",
  SOSPESA: "Sospesa",
  IN_SVOLGIMENTO: "In svolgimento",
};

/** Formatta il livello di difficoltà come nel mockup UI_MD_1 (es. "2 (Base)"), oppure "—" se assente. */
export function formattaLivelloDifficolta(livello: number | null): string {
  if (livello === null) return "—";
  const nome = NOMI_LIVELLO[livello];
  return nome ? `${livello} (${nome})` : String(livello);
}

/** Formatta la frequenza settimanale in italiano (es. "1,8 / settimana", "2 / settimana"). */
export function formattaFrequenzaSettimanale(frequenza: number): string {
  const numero = Number.isInteger(frequenza)
    ? String(frequenza)
    : frequenza.toLocaleString("it-IT", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      });
  return `${numero} / settimana`;
}

/** Restituisce l'etichetta leggibile dello stato della sessione. */
export function formattaStatoSessione(stato: StatoSessione): string {
  return ETICHETTE_STATO_SESSIONE[stato];
}

/** Formatta una data ISO della sessione nel formato DD/MM/YYYY (it-IT). */
export function formattaDataSessione(dataIso: string): string {
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return dataIso;
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(data);
}

const GIORNI_FINESTRA_FREQUENZA = 28;
const SETTIMANE_FINESTRA_FREQUENZA = 4;
const MS_PER_GIORNO = 86_400_000;

type SessioneNormalizzata = {
  id?: string;
  data: Date;
  timestamp: number;
  stato: StatoSessione;
  punteggio: number | null;
  livelloDifficolta: number;
};

function toDataValida(valore: Date | string): Date | null {
  const data =
    valore instanceof Date ? new Date(valore.getTime()) : new Date(valore);
  return Number.isNaN(data.getTime()) ? null : data;
}

function normalizzaSessioni(
  sessioni: readonly SessionePerAndamento[],
): SessioneNormalizzata[] {
  const risultato: SessioneNormalizzata[] = [];
  for (const sessione of sessioni) {
    const data = toDataValida(sessione.data);
    if (!data) continue;
    risultato.push({
      ...(sessione.id ? { id: sessione.id } : {}),
      data,
      timestamp: data.getTime(),
      stato: sessione.stato,
      punteggio: sessione.punteggio,
      livelloDifficolta: sessione.livelloDifficolta,
    });
  }
  return risultato;
}

function isPunteggioValido(valore: number | null): valore is number {
  return typeof valore === "number" && Number.isFinite(valore);
}

/**
 * Calcola gli indicatori di andamento del paziente a partire dalle sue sessioni:
 * - numero di sessioni completate;
 * - frequenza settimanale media sulle ultime 4 settimane (28 giorni fino a `riferimento`);
 * - punteggio medio arrotondato all'intero (o `null` senza sessioni completate con punteggio);
 * - livello di difficoltà della sessione più recente (preferendo le completate);
 * - serie storica dei punteggi ordinata cronologicamente in modo crescente.
 */
export function calcolaAndamento(
  sessioni: readonly SessionePerAndamento[],
  riferimento: Date = new Date(),
): AndamentoPaziente {
  const normalizzate = normalizzaSessioni(sessioni);
  const completate = normalizzate.filter(
    (sessione) => sessione.stato === "COMPLETATA",
  );
  const numeroSessioniCompletate = completate.length;

  const fineFinestra = Number.isNaN(riferimento.getTime())
    ? Date.now()
    : riferimento.getTime();
  const inizioFinestra =
    fineFinestra - GIORNI_FINESTRA_FREQUENZA * MS_PER_GIORNO;
  const sessioniUltimeQuattroSettimane = completate.filter(
    (sessione) =>
      sessione.timestamp >= inizioFinestra &&
      sessione.timestamp <= fineFinestra,
  ).length;
  const frequenzaSettimanale =
    Math.round(
      (sessioniUltimeQuattroSettimane / SETTIMANE_FINESTRA_FREQUENZA) * 10,
    ) / 10;

  const completateConPunteggio = completate.filter((sessione) =>
    isPunteggioValido(sessione.punteggio),
  );
  const punteggioMedio =
    completateConPunteggio.length === 0
      ? null
      : Math.round(
          completateConPunteggio.reduce(
            (somma, sessione) => somma + (sessione.punteggio as number),
            0,
          ) / completateConPunteggio.length,
        );

  const riferimentoLivello = [
    ...(completate.length > 0 ? completate : normalizzate),
  ].sort((a, b) => b.timestamp - a.timestamp)[0];
  const livelloAttuale = riferimentoLivello
    ? riferimentoLivello.livelloDifficolta
    : null;

  const serieStorica: PuntoSerieAndamento[] = [...completateConPunteggio]
    .sort((a, b) => a.timestamp - b.timestamp)
    .map((sessione) => ({
      ...(sessione.id ? { sessioneId: sessione.id } : {}),
      data: sessione.data.toISOString(),
      punteggio: sessione.punteggio as number,
      livelloDifficolta: sessione.livelloDifficolta,
    }));

  return {
    numeroSessioniCompletate,
    frequenzaSettimanale,
    punteggioMedio,
    livelloAttuale,
    serieStorica,
  };
}
