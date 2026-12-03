import { Types } from "mongoose";
import type {
  AreaCognitiva,
  EsercizioGenerato,
  Livello,
  Memorizzazione,
  TipoEsercizio,
} from "@/db/generatore/tipi";
import type { StatoSessione } from "@/lib/andamento";
import {
  decifraPunteggio,
  type RispostaEsercizio,
  type RispostaEsercizioInput,
} from "./crittografiaSessione";
import {
  SessioneStimolazione,
  leggiRisposteSubdocumento,
  type DocumentoSessioneStimolazione,
} from "./schema";

const PATTERN_OBJECT_ID = /^[0-9a-fA-F]{24}$/;

/** Rappresentazione decifrata di un esercizio all'interno di una sessione. */
export type EsercizioSessione = EsercizioGenerato & {
  id: string;
  risposte: RispostaEsercizio[];
};

/** Rappresentazione decifrata di una sessione di stimolazione restituita dal Model. */
export type SessioneStimolazioneDettaglio = {
  id: string;
  paziente: string;
  piano: string | null;
  data: Date;
  stato: StatoSessione;
  punteggio: number | null;
  livelloDifficolta: Livello;
  esercizi: EsercizioSessione[];
};

/** Esito di `riprendi`: copre sia il ripristino sull'esercizio corrente sia `Esercizi terminati`. */
export type EsitoRipresaSessione = {
  sessione: SessioneStimolazioneDettaglio;
  esercizioCorrente: EsercizioSessione | null;
  indiceEsercizio: number | null;
  tuttiEserciziConclusi: boolean;
};

/** Parametri per avviare e persistere una nuova sessione di stimolazione. */
export type ParametriAvvioSessione = {
  pazienteId: string;
  pianoId?: string | null;
  livelloDifficolta: Livello;
  esercizi: readonly EsercizioGenerato[];
  data?: Date;
};

/** Coppia esercizio-risposta passata a `salvaRisposteConfermate` in caso di uscita volontaria. */
export type RispostaDaSalvare = {
  esercizioId: string | number;
  risposta: RispostaEsercizioInput;
};

// Types.ObjectId.isValid accetta anche stringhe arbitrarie di 12 byte: il controllo hex evita falsi positivi.
export function isObjectIdValido(valore: string): boolean {
  return PATTERN_OBJECT_ID.test(valore) && Types.ObjectId.isValid(valore);
}

export async function trovaSessioneOBattiErrore(
  sessioneId: string,
): Promise<DocumentoSessioneStimolazione> {
  if (!isObjectIdValido(sessioneId)) {
    throw new Error("Identificativo sessione non valido.");
  }
  const documento = await SessioneStimolazione.findById(sessioneId);
  if (!documento) {
    throw new Error("Sessione di stimolazione non trovata.");
  }
  return documento;
}

function mappaMemorizzazione(
  valore: { elementi: string[]; secondi: number } | null | undefined,
): Memorizzazione | undefined {
  if (!valore) return undefined;
  return {
    elementi: [...valore.elementi],
    secondi: valore.secondi,
  };
}

/** Converte un documento Mongoose in `SessioneStimolazioneDettaglio` con campi sanitari decifrati. */
export function mappaSessioneDettaglio(
  documento: DocumentoSessioneStimolazione,
): SessioneStimolazioneDettaglio {
  const punteggioRaw = documento.get("punteggio", null, { getters: false });
  return {
    id: documento._id.toString(),
    paziente: documento.paziente.toString(),
    piano: documento.piano ? documento.piano.toString() : null,
    data: new Date(documento.data.getTime()),
    stato: documento.stato as StatoSessione,
    punteggio: decifraPunteggio(punteggioRaw),
    livelloDifficolta: documento.livelloDifficolta as Livello,
    esercizi: documento.esercizi.map((esercizio) => {
      const id = esercizio._id ? esercizio._id.toString() : "";
      const [primoAiuto, secondoAiuto] = esercizio.aiuti;
      const memorizzazione = mappaMemorizzazione(esercizio.memorizzazione);
      return {
        id,
        area: esercizio.area as AreaCognitiva,
        tipo: esercizio.tipo as TipoEsercizio,
        livelloDifficolta: esercizio.livelloDifficolta as Livello,
        quesito: esercizio.quesito,
        ...(esercizio.stimolo != null ? { stimolo: esercizio.stimolo } : {}),
        ...(memorizzazione !== undefined ? { memorizzazione } : {}),
        opzioniRisposta: [...esercizio.opzioniRisposta],
        rispostaCorretta: esercizio.rispostaCorretta,
        aiuti: [primoAiuto, secondoAiuto],
        chiave: esercizio.chiave,
        risposte: leggiRisposteSubdocumento(esercizio),
      };
    }),
  };
}
