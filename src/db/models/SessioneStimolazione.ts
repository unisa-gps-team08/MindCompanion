import { Types } from "mongoose";
import type { PrestazioniPerArea } from "@/db/generatore/tipi";
import { STATI_SESSIONE, type StatoSessione } from "@/lib/andamento";
import {
  calcolaPrestazioniDaSessioni,
  calcolaPunteggio,
  calcolaPunteggioEsercizio,
  getAiuto,
  haRispostaUnivoca,
  verificaRisposta,
} from "../sessioneStimolazione/calcoli";
import {
  ErroreTransizioneSessione,
  TRANSIZIONI_CONSENTITE,
  isEsercizioConcluso,
  tuttiEserciziConclusi,
} from "../sessioneStimolazione/cicloVita";
import {
  avvia,
  salvaAvanzamento,
  salvaRisposteConfermate,
  type RispostaAvanzamentoInput,
} from "../sessioneStimolazione/comandi";
import {
  completa,
  riprendi,
  sospendi,
} from "../sessioneStimolazione/transizioni";
import {
  LIVELLI_AIUTO,
  type LivelloAiuto,
  type RispostaEsercizio,
  type RispostaEsercizioInput,
} from "../sessioneStimolazione/crittografiaSessione";
import {
  isObjectIdValido,
  mappaSessioneDettaglio,
  type EsercizioSessione,
  type EsitoRipresaSessione,
  type ParametriAvvioSessione,
  type RispostaDaSalvare,
  type SessioneStimolazioneDettaglio,
} from "../sessioneStimolazione/mapper";
import { SessioneStimolazione } from "../sessioneStimolazione/schema";

export {
  ErroreTransizioneSessione,
  LIVELLI_AIUTO,
  STATI_SESSIONE,
  SessioneStimolazione,
  TRANSIZIONI_CONSENTITE,
  avvia,
  calcolaPrestazioniDaSessioni,
  calcolaPunteggio,
  calcolaPunteggioEsercizio,
  completa,
  getAiuto,
  haRispostaUnivoca,
  isEsercizioConcluso,
  riprendi,
  salvaAvanzamento,
  salvaRisposteConfermate,
  sospendi,
  tuttiEserciziConclusi,
  verificaRisposta,
};
export type {
  EsercizioSessione,
  EsitoRipresaSessione,
  LivelloAiuto,
  ParametriAvvioSessione,
  RispostaAvanzamentoInput,
  RispostaDaSalvare,
  RispostaEsercizio,
  RispostaEsercizioInput,
  SessioneStimolazioneDettaglio,
  StatoSessione,
};

/**
 * getSessioniSvolte(pazienteId) del class diagram (RF_MD_2, RF_PZ_2, RF_TT_2):
 * restituisce le sessioni del paziente ordinate dalla più recente, con `punteggio` e `risposte`
 * decifrati tramite il Servizio Crittografia (RNF_FUN_4).
 */
export async function getSessioniSvolte(
  pazienteId: string,
): Promise<SessioneStimolazioneDettaglio[]> {
  if (!isObjectIdValido(pazienteId)) return [];

  const documenti = await SessioneStimolazione.find({
    paziente: new Types.ObjectId(pazienteId),
  }).sort({ data: -1 });

  return documenti.map(mappaSessioneDettaglio);
}

/**
 * Legge una sessione solo se appartiene al paziente indicato (RF_PZ_2): `null` per id non valido,
 * sessione inesistente o di un altro paziente, così il chiamante non distingue i due casi.
 */
export async function getSessionePaziente(
  pazienteId: string,
  sessioneId: string,
): Promise<SessioneStimolazioneDettaglio | null> {
  if (!isObjectIdValido(pazienteId) || !isObjectIdValido(sessioneId)) {
    return null;
  }

  const documento = await SessioneStimolazione.findOne({
    _id: new Types.ObjectId(sessioneId),
    paziente: new Types.ObjectId(pazienteId),
  });

  return documento ? mappaSessioneDettaglio(documento) : null;
}

/**
 * Restituisce le chiavi deduplicate degli esercizi presenti nelle ultime `numeroSessioni` sessioni
 * del paziente (indipendentemente dallo stato), per alimentare `OpzioniGenerazione.escludi` (#87).
 */
export async function getChiaviRecenti(
  pazienteId: string,
  numeroSessioni = 5,
): Promise<string[]> {
  if (
    !isObjectIdValido(pazienteId) ||
    !Number.isInteger(numeroSessioni) ||
    numeroSessioni <= 0
  ) {
    return [];
  }

  const documenti = await SessioneStimolazione.find({
    paziente: new Types.ObjectId(pazienteId),
  })
    .sort({ data: -1 })
    .limit(numeroSessioni)
    .select("esercizi.chiave")
    .lean<{ esercizi?: Array<{ chiave?: string }> }[]>();

  const chiavi = new Set<string>();
  for (const documento of documenti) {
    for (const esercizio of documento.esercizi ?? []) {
      if (typeof esercizio.chiave === "string" && esercizio.chiave.length > 0) {
        chiavi.add(esercizio.chiave);
      }
    }
  }
  return Array.from(chiavi);
}

/**
 * Calcola le prestazioni recenti per ciascuna area cognitiva sulle ultime `numeroSessioni`
 * sessioni `COMPLETATA` del paziente: quota `0..1` di esercizi risolti correttamente al primo
 * tentativo (`corretta && livelloAiuto === 0`), oppure `0.5` se un'area non compare nel campione.
 */
export async function getPrestazioniRecenti(
  pazienteId: string,
  numeroSessioni = 5,
): Promise<PrestazioniPerArea> {
  if (
    !isObjectIdValido(pazienteId) ||
    !Number.isInteger(numeroSessioni) ||
    numeroSessioni <= 0
  ) {
    return { MEMORIA: 0.5, ATTENZIONE: 0.5, LINGUAGGIO: 0.5 };
  }

  const documenti = await SessioneStimolazione.find({
    paziente: new Types.ObjectId(pazienteId),
    stato: "COMPLETATA",
  })
    .sort({ data: -1 })
    .limit(numeroSessioni);

  return calcolaPrestazioniDaSessioni(documenti.map(mappaSessioneDettaglio));
}
