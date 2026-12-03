import { PARAMETRI_LIVELLO } from "../../configurazione";
import { impronta, normalizza } from "../../normalizza";
import {
  LIVELLI,
  type Casuale,
  type EsercizioGenerato,
  type FamigliaEsercizio,
  type Livello,
  type TipoEsercizio,
} from "../../tipi";
import { apertureAiuti } from "../linguaggio/comune";

// Funzioni condivise dalle famiglie di Attenzione (#89).

/** Oggetto famiglia di Attenzione, valido per tutti i livelli. */
export function famigliaAttenzione(
  tipo: TipoEsercizio,
  funzioni: Pick<
    FamigliaEsercizio,
    "genera" | "risolvi" | "stimaDifficolta" | "muta"
  >,
): FamigliaEsercizio {
  return { tipo, area: "ATTENZIONE", livelliSupportati: LIVELLI, ...funzioni };
}

/** Numero di opzioni del livello (configurazione.ts). */
export function opzioniDelLivello(livello: Livello): number {
  return PARAMETRI_LIVELLO[livello].opzioni;
}

/**
 * Esercizio di Attenzione con stimolo e opzioni testuali. La chiave dipende da quesito, stimolo
 * e insieme delle opzioni: l'ordine in cui le opzioni sono mostrate non crea un esercizio nuovo.
 */
export function esercizioAttenzione(
  casuale: Casuale,
  dati: {
    tipo: TipoEsercizio;
    livello: Livello;
    quesito: string;
    stimolo: string;
    risposta: string;
    opzioni: readonly string[];
    aiuti: readonly [string, string];
  },
): EsercizioGenerato {
  const [primaApertura, secondaApertura] = apertureAiuti(casuale);
  return {
    area: "ATTENZIONE",
    tipo: dati.tipo,
    livelloDifficolta: dati.livello,
    quesito: dati.quesito,
    stimolo: dati.stimolo,
    opzioniRisposta: [...dati.opzioni],
    rispostaCorretta: dati.risposta,
    aiuti: [
      `${primaApertura} ${dati.aiuti[0]}`,
      `${secondaApertura} ${dati.aiuti[1]}`,
    ],
    chiave: impronta(
      dati.tipo,
      dati.quesito,
      dati.stimolo,
      ...dati.opzioni.map(normalizza).sort(),
    ),
  };
}
