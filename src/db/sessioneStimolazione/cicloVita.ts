import type { StatoSessione } from "@/lib/andamento";
import type { RispostaEsercizio } from "./crittografiaSessione";

/** Errore sollevato quando un'operazione viola lo statechart "Ciclo della sessione di stimolazione". */
export class ErroreTransizioneSessione extends Error {
  readonly statoAttuale: StatoSessione;
  readonly statoRichiesto?: StatoSessione;
  readonly operazione: string;

  constructor(
    messaggio: string,
    statoAttuale: StatoSessione,
    operazione: string,
    statoRichiesto?: StatoSessione,
  ) {
    super(messaggio);
    this.name = "ErroreTransizioneSessione";
    this.statoAttuale = statoAttuale;
    this.operazione = operazione;
    this.statoRichiesto = statoRichiesto;
  }
}

/** Transizioni consentite nello statechart "Ciclo della sessione di stimolazione" (RAD 3.4.6.1.3). */
export const TRANSIZIONI_CONSENTITE: Readonly<
  Record<StatoSessione, readonly StatoSessione[]>
> = {
  IN_SVOLGIMENTO: ["SOSPESA", "COMPLETATA", "INTERROTTA"],
  SOSPESA: ["IN_SVOLGIMENTO"],
  COMPLETATA: [],
  INTERROTTA: [],
};

/** Verifica se la transizione tra due stati della sessione è consentita dallo statechart. */
export function isTransizioneConsentita(
  da: StatoSessione,
  a: StatoSessione,
): boolean {
  return TRANSIZIONI_CONSENTITE[da].includes(a);
}

/** Impone la validità della transizione di stato secondo lo statechart, altrimenti lancia errore. */
export function verificaTransizione(
  da: StatoSessione,
  a: StatoSessione,
  operazione: string,
): void {
  if (!isTransizioneConsentita(da, a)) {
    throw new ErroreTransizioneSessione(
      `Transizione non consentita da ${da} a ${a} durante ${operazione}.`,
      da,
      operazione,
      a,
    );
  }
}

/** Verifica che la sessione sia nello stato `IN_SVOLGIMENTO` prima di registrare risposte. */
export function verificaInSvolgimento(
  stato: StatoSessione,
  operazione: string,
): void {
  if (stato !== "IN_SVOLGIMENTO") {
    throw new ErroreTransizioneSessione(
      `Operazione ${operazione} consentita solo in stato IN_SVOLGIMENTO (stato attuale: ${stato}).`,
      stato,
      operazione,
    );
  }
}

export type EsercizioConRisposte = {
  risposte: readonly RispostaEsercizio[];
};

/**
 * Un esercizio è concluso quando esiste almeno una risposta confermata corretta oppure
 * quando sono stati esauriti i due aiuti progressivi (`livelloAiuto === 2`) con risposta confermata.
 */
export function isEsercizioConcluso(
  risposte: readonly RispostaEsercizio[],
): boolean {
  return risposte.some(
    (risposta) =>
      risposta.confermata && (risposta.corretta || risposta.livelloAiuto === 2),
  );
}

/** Vero se la sessione ha almeno un esercizio e tutti gli esercizi risultano conclusi. */
export function tuttiEserciziConclusi(
  esercizi: readonly EsercizioConRisposte[],
): boolean {
  return (
    esercizi.length > 0 &&
    esercizi.every((esercizio) => isEsercizioConcluso(esercizio.risposte))
  );
}

/** Restituisce l'indice del primo esercizio non ancora concluso, oppure -1 se sono tutti conclusi. */
export function trovaIndicePrimoEsercizioNonConcluso(
  esercizi: readonly EsercizioConRisposte[],
): number {
  return esercizi.findIndex(
    (esercizio) => !isEsercizioConcluso(esercizio.risposte),
  );
}

/** Restituisce il numero di risposte confermate errate già registrate sull'esercizio. */
export function contaErroriConfermati(
  risposte: readonly RispostaEsercizio[],
): number {
  return risposte.filter(
    (risposta) => risposta.confermata && !risposta.corretta,
  ).length;
}

/**
 * Impone la regola dello statechart (`aiuti++` a ogni risposta errata confermata):
 * `livelloAiuto` del tentativo deve coincidere con il numero di errori confermati precedenti.
 */
export function verificaLivelloAiuto(
  risposteEsistenti: readonly RispostaEsercizio[],
  livelloAiuto: number,
  stato: StatoSessione,
  operazione: string,
): void {
  const livelloAtteso = contaErroriConfermati(risposteEsistenti);
  if (livelloAiuto !== livelloAtteso) {
    throw new ErroreTransizioneSessione(
      `Livello di aiuto non coerente con lo statechart durante ${operazione}: atteso ${livelloAtteso}, ricevuto ${livelloAiuto}.`,
      stato,
      operazione,
    );
  }
}
