import { randomInt } from "node:crypto";

import {
  DIMENSIONE_POPOLAZIONE,
  GENERAZIONI_MAX,
  GENERAZIONI_SENZA_MIGLIORAMENTO,
  PROBABILITA_CROSSOVER,
  TEMPO_MAX_GENERAZIONE_MS,
} from "./configurazione";
import {
  calcolaFitness,
  contaTipiDisponibili,
  stimaConRegistro,
  type ContestoFitness,
} from "./fitness";
import { normalizza } from "./normalizza";
import { calcolaObiettivi, ordinaSessione, validaParametri } from "./obiettivi";
import {
  creaIndividuo,
  crossoverPerArea,
  elite,
  muta,
  nuoviScarti,
  ripara,
  selezionaTorneo,
  type ContestoOperatori,
} from "./operatori";
import { famiglieDi } from "./registro";
import { creaCasuale } from "./casuale";
import {
  AREE_COGNITIVE,
  ErroreGenerazione,
  type EsercizioGenerato,
  type EsercizioPaziente,
  type Individuo,
  type OpzioniGenerazione,
  type StatisticheGenerazione,
} from "./tipi";
import { validaSessione, validaUnivocita } from "./validatori";

// Ciclo evolutivo del Generatore Esercizi (#87). È l'unico punto d'ingresso per la sessione
// di stimolazione (#102): gli altri file del modulo restano dettagli interni.

export { validaUnivocita } from "./validatori";
export { ErroreGenerazione } from "./tipi";
export type {
  EsercizioGenerato,
  EsercizioPaziente,
  OpzioniGenerazione,
  PrestazioniPerArea,
  StatisticheGenerazione,
} from "./tipi";

export type RisultatoGenerazione = {
  esercizi: EsercizioGenerato[];
  statistiche: StatisticheGenerazione;
};

/** Il seme di produzione viene da node:crypto; un seme passato dal chiamante deve essere un intero sicuro. */
function semeDi(opzioni: OpzioniGenerazione): number {
  if (opzioni.seme === undefined) return randomInt(0, 2 ** 32);
  if (!Number.isSafeInteger(opzioni.seme)) {
    throw new ErroreGenerazione(
      "PARAMETRI_NON_VALIDI",
      "Il seme deve essere un numero intero.",
    );
  }
  return opzioni.seme;
}

function migliore(popolazione: readonly Individuo[]): Individuo {
  return popolazione.reduce((primo, individuo) =>
    individuo.fitness > primo.fitness ? individuo : primo,
  );
}

/**
 * Genera la sessione e restituisce anche le statistiche dell'evoluzione.
 * Lancia `ErroreGenerazione` con PARAMETRI_NON_VALIDI o POPOLAZIONE_NON_VALIDA.
 */
export function generaConStatistiche(
  livello: number,
  numero: number,
  opzioni: OpzioniGenerazione = {},
): RisultatoGenerazione {
  validaParametri(livello, numero);
  const casuale = creaCasuale(semeDi(opzioni));
  const inizio = performance.now();
  const tempoScaduto = () =>
    performance.now() - inizio > TEMPO_MAX_GENERAZIONE_MS;

  const obiettivi = calcolaObiettivi(livello, numero, opzioni.prestazioni);
  if (
    AREE_COGNITIVE.some(
      (area) =>
        obiettivi.quote[area] > 0 && famiglieDi(area, livello).length === 0,
    )
  ) {
    throw new ErroreGenerazione(
      "POPOLAZIONE_NON_VALIDA",
      "Manca una famiglia di esercizi per un'area richiesta.",
    );
  }

  const contesto: ContestoOperatori = {
    casuale,
    livello,
    scarti: nuoviScarti(),
  };
  const contestoFitness: ContestoFitness = {
    obiettivi,
    escludi: new Set(opzioni.escludi ?? []),
    tipiDisponibili: contaTipiDisponibili(livello),
  };
  let valutazioni = 0;
  const valuta = (esercizi: EsercizioGenerato[]): Individuo => {
    valutazioni++;
    return { esercizi, fitness: calcolaFitness(esercizi, contestoFitness) };
  };

  // Popolazione iniziale: si fermano i tentativi allo scadere del tempo o dopo troppi fallimenti.
  let popolazione: Individuo[] = [];
  for (
    let tentativo = 0;
    popolazione.length < DIMENSIONE_POPOLAZIONE &&
    tentativo < 3 * DIMENSIONE_POPOLAZIONE;
    tentativo++
  ) {
    if (tempoScaduto()) break;
    const esercizi = creaIndividuo(contesto, obiettivi);
    if (esercizi) popolazione.push(valuta(esercizi));
  }
  if (popolazione.length === 0) {
    throw new ErroreGenerazione(
      "POPOLAZIONE_NON_VALIDA",
      "Nessuna sessione valida generata.",
    );
  }

  let campione = migliore(popolazione);
  const storiaFitness = [campione.fitness];
  let generazioni = 0;
  let stallo = 0;
  const dimensione = popolazione.length;

  while (
    generazioni < GENERAZIONI_MAX &&
    stallo < GENERAZIONI_SENZA_MIGLIORAMENTO &&
    !tempoScaduto()
  ) {
    const nuova = elite(popolazione);
    while (nuova.length < dimensione && !tempoScaduto()) {
      const primo = selezionaTorneo(popolazione, casuale);
      const secondo = selezionaTorneo(popolazione, casuale);
      const figlio =
        casuale.numero() < PROBABILITA_CROSSOVER
          ? crossoverPerArea(primo.esercizi, secondo.esercizi, casuale)
          : [...primo.esercizi];
      // Un figlio che non si può riparare è sostituito da una copia del primo genitore, già valido.
      nuova.push(
        valuta(ripara(contesto, muta(contesto, figlio)) ?? [...primo.esercizi]),
      );
    }
    popolazione = nuova;
    generazioni++;

    const migliorePopolazione = migliore(popolazione);
    if (migliorePopolazione.fitness > campione.fitness) {
      campione = migliorePopolazione;
      stallo = 0;
    } else {
      stallo++;
    }
    storiaFitness.push(campione.fitness);
  }

  const esercizi = ordinaSessione(campione.esercizi, stimaConRegistro);
  if (!validaSessione(esercizi, numero, obiettivi.quote)) {
    throw new ErroreGenerazione(
      "POPOLAZIONE_NON_VALIDA",
      "La sessione generata non supera la verifica finale.",
    );
  }
  return {
    esercizi,
    statistiche: {
      generazioni,
      valutazioni,
      scarti: contesto.scarti,
      storiaFitness,
      millisecondi: Math.round(performance.now() - inizio),
    },
  };
}

/**
 * `generaEserciziCalibrati` del class diagram: gli esercizi di una sessione, calibrati sul
 * livello del piano e sulle prestazioni recenti, nuovi rispetto a `opzioni.escludi`.
 */
export function generaEserciziCalibrati(
  livello: number,
  numero: number,
  opzioni: OpzioniGenerazione = {},
): EsercizioGenerato[] {
  return generaConStatistiche(livello, numero, opzioni).esercizi;
}

/** `verificaRisposta` del class diagram: confronto dopo normalizza. */
export function verificaRisposta(
  esercizio: EsercizioGenerato,
  risposta: string,
): boolean {
  return normalizza(risposta) === normalizza(esercizio.rispostaCorretta);
}

/** `getAiuto` del class diagram: l'aiuto 1 o 2; `undefined` per altri valori. */
export function getAiuto(
  esercizio: EsercizioGenerato,
  livelloAiuto: number,
): string | undefined {
  return livelloAiuto === 1 || livelloAiuto === 2
    ? esercizio.aiuti[livelloAiuto - 1]
    : undefined;
}

/** `haRispostaUnivoca` del class diagram: l'esercizio ha una e una sola risposta esatta (V3). */
export function haRispostaUnivoca(esercizio: EsercizioGenerato): boolean {
  return validaUnivocita(esercizio);
}

/**
 * Proiezione dell'esercizio per il paziente, con i primi `aiutiSbloccati` aiuti (da 0 a 2).
 * I campi si copiano uno per uno: un campo aggiunto in futuro a `EsercizioGenerato` non esce
 * dal server finché non viene aggiunto qui di proposito.
 */
export function vistaPaziente(
  esercizio: EsercizioGenerato,
  aiutiSbloccati = 0,
): EsercizioPaziente {
  const sbloccati = Math.min(2, Math.max(0, Math.trunc(aiutiSbloccati)));
  return {
    area: esercizio.area,
    tipo: esercizio.tipo,
    livelloDifficolta: esercizio.livelloDifficolta,
    quesito: esercizio.quesito,
    ...(esercizio.stimolo === undefined ? {} : { stimolo: esercizio.stimolo }),
    ...(esercizio.memorizzazione === undefined
      ? {}
      : {
          memorizzazione: {
            elementi: [...esercizio.memorizzazione.elementi],
            secondi: esercizio.memorizzazione.secondi,
          },
        }),
    opzioniRisposta: [...esercizio.opzioniRisposta],
    aiuti: esercizio.aiuti.slice(0, sbloccati),
  };
}
