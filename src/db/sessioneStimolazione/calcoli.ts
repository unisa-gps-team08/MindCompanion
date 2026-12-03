import {
  getAiuto as getAiutoGeneratore,
  haRispostaUnivoca as haRispostaUnivocaGeneratore,
  verificaRisposta as verificaRispostaGeneratore,
  type EsercizioGenerato,
  type PrestazioniPerArea,
} from "@/db/generatore";
import {
  type AreaCognitiva,
  type Livello,
  type Memorizzazione,
  type TipoEsercizio,
} from "@/db/generatore/tipi";
import type { EsercizioConRisposte } from "./cicloVita";
import type { RispostaEsercizio } from "./crittografiaSessione";

const PRESTAZIONE_PREDEFINITA = 0.5;

/**
 * Calcola il punteggio del singolo esercizio secondo la regola #84:
 * - `1` se corretto al primo tentativo (`corretta && livelloAiuto === 0`);
 * - `0.5` dopo il primo aiuto (`livelloAiuto === 1`);
 * - `0.25` dopo il secondo aiuto (`livelloAiuto === 2`);
 * - `0` se errato o privo di risposta confermata corretta.
 */
export function calcolaPunteggioEsercizio(
  risposte: readonly RispostaEsercizio[],
): number {
  const corretta = risposte.find(
    (risposta) => risposta.confermata && risposta.corretta,
  );
  if (!corretta) return 0;
  if (corretta.livelloAiuto === 0) return 1;
  if (corretta.livelloAiuto === 1) return 0.5;
  if (corretta.livelloAiuto === 2) return 0.25;
  return 0;
}

/**
 * Calcola il punteggio percentuale della sessione: `Math.round(media * 100)` sui punteggi dei singoli
 * esercizi (0..100).
 */
export function calcolaPunteggio(
  esercizi: readonly EsercizioConRisposte[],
): number {
  if (esercizi.length === 0) return 0;
  const somma = esercizi.reduce(
    (totale, esercizio) =>
      totale + calcolaPunteggioEsercizio(esercizio.risposte),
    0,
  );
  return Math.round((somma / esercizi.length) * 100);
}

/**
 * Calcola la quota (`0..1`) di esercizi risolti correttamente al primo tentativo
 * (`confermata && corretta && livelloAiuto === 0`) per ciascuna area cognitiva;
 * usa `0.5` come valore predefinito quando un'area non ha esercizi nel campione.
 */
export function calcolaPrestazioniDaSessioni(
  sessioni: readonly {
    esercizi: readonly {
      area: AreaCognitiva;
      risposte: readonly RispostaEsercizio[];
    }[];
  }[],
): PrestazioniPerArea {
  const totali: Record<AreaCognitiva, number> = {
    MEMORIA: 0,
    ATTENZIONE: 0,
    LINGUAGGIO: 0,
  };
  const primiTentativi: Record<AreaCognitiva, number> = {
    MEMORIA: 0,
    ATTENZIONE: 0,
    LINGUAGGIO: 0,
  };

  for (const sessione of sessioni) {
    for (const esercizio of sessione.esercizi) {
      totali[esercizio.area] += 1;
      const risoltoAlPrimoTentativo = esercizio.risposte.some(
        (risposta) =>
          risposta.confermata &&
          risposta.corretta &&
          risposta.livelloAiuto === 0,
      );
      if (risoltoAlPrimoTentativo) {
        primiTentativi[esercizio.area] += 1;
      }
    }
  }

  return {
    MEMORIA:
      totali.MEMORIA === 0
        ? PRESTAZIONE_PREDEFINITA
        : primiTentativi.MEMORIA / totali.MEMORIA,
    ATTENZIONE:
      totali.ATTENZIONE === 0
        ? PRESTAZIONE_PREDEFINITA
        : primiTentativi.ATTENZIONE / totali.ATTENZIONE,
    LINGUAGGIO:
      totali.LINGUAGGIO === 0
        ? PRESTAZIONE_PREDEFINITA
        : primiTentativi.LINGUAGGIO / totali.LINGUAGGIO,
  };
}

export type EsercizioCompatibile = {
  area: AreaCognitiva;
  tipo: TipoEsercizio;
  livelloDifficolta: Livello;
  quesito: string;
  stimolo?: string | null;
  memorizzazione?:
    Memorizzazione | { elementi: readonly string[]; secondi: number } | null;
  opzioniRisposta: readonly string[];
  rispostaCorretta: string;
  aiuti: readonly string[];
  chiave: string;
};

/** Converte un esercizio persistito/subdocumento Mongoose nel contratto `EsercizioGenerato` (#87). */
export function toEsercizioGenerato(
  esercizio: EsercizioCompatibile,
): EsercizioGenerato {
  if (esercizio.aiuti.length !== 2) {
    throw new Error("Ogni esercizio deve avere esattamente 2 aiuti.");
  }
  const [primoAiuto, secondoAiuto] = esercizio.aiuti;
  return {
    area: esercizio.area,
    tipo: esercizio.tipo,
    livelloDifficolta: esercizio.livelloDifficolta,
    quesito: esercizio.quesito,
    ...(esercizio.stimolo != null ? { stimolo: esercizio.stimolo } : {}),
    ...(esercizio.memorizzazione != null
      ? {
          memorizzazione: {
            elementi: [...esercizio.memorizzazione.elementi],
            secondi: esercizio.memorizzazione.secondi,
          },
        }
      : {}),
    opzioniRisposta: [...esercizio.opzioniRisposta],
    rispostaCorretta: esercizio.rispostaCorretta,
    aiuti: [primoAiuto, secondoAiuto],
    chiave: esercizio.chiave,
  };
}

/** Delega `Esercizio.verificaRisposta(risposta)` al Generatore Esercizi (#87). */
export function verificaRisposta(
  esercizio: EsercizioCompatibile,
  risposta: string,
): boolean {
  return verificaRispostaGeneratore(toEsercizioGenerato(esercizio), risposta);
}

/** Delega `Esercizio.getAiuto(livelloAiuto)` al Generatore Esercizi (#87). */
export function getAiuto(
  esercizio: EsercizioCompatibile,
  livelloAiuto: number,
): string | undefined {
  return getAiutoGeneratore(toEsercizioGenerato(esercizio), livelloAiuto);
}

/** Delega `Esercizio.haRispostaUnivoca()` al Generatore Esercizi (#87). */
export function haRispostaUnivoca(esercizio: EsercizioCompatibile): boolean {
  return haRispostaUnivocaGeneratore(toEsercizioGenerato(esercizio));
}
