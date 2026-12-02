import { Types } from "mongoose";
import { LIVELLI, NUMERO_ESERCIZI_MAX, NUMERO_ESERCIZI_MIN } from "@/db/generatore/tipi";
import type { StatoSessione } from "@/lib/andamento";
import {
  ErroreTransizioneSessione,
  isEsercizioConcluso,
  verificaInSvolgimento,
  verificaTransizione,
} from "./cicloVita";
import {
  normalizzaRispostaInput,
  type RispostaEsercizio,
  type RispostaEsercizioInput,
} from "./crittografiaSessione";
import {
  isObjectIdValido,
  mappaSessioneDettaglio,
  trovaSessioneOBattiErrore,
  type ParametriAvvioSessione,
  type RispostaDaSalvare,
  type SessioneStimolazioneDettaglio,
} from "./mapper";
import {
  SessioneStimolazione,
  leggiRisposteSubdocumento,
  type DocumentoSessioneStimolazione,
} from "./schema";

function trovaIndiceEsercizio(
  esercizi: DocumentoSessioneStimolazione["esercizi"],
  identificatore: string | number,
): number {
  if (typeof identificatore === "number") {
    if (!Number.isInteger(identificatore) || identificatore < 0 || identificatore >= esercizi.length) {
      throw new Error("Indice esercizio non valido per la sessione.");
    }
    return identificatore;
  }
  const perId = esercizi.findIndex((esercizio) => esercizio._id?.toString() === identificatore);
  if (perId !== -1) return perId;
  const perChiave = esercizi.findIndex((esercizio) => esercizio.chiave === identificatore);
  if (perChiave !== -1) return perChiave;
  throw new Error("Esercizio non trovato nella sessione.");
}

function isStessaRisposta(prima: RispostaEsercizio, seconda: RispostaEsercizio): boolean {
  return (
    prima.rispostaData === seconda.rispostaData &&
    prima.corretta === seconda.corretta &&
    prima.livelloAiuto === seconda.livelloAiuto &&
    prima.confermata === seconda.confermata &&
    prima.dataOra.getTime() === seconda.dataOra.getTime()
  );
}

/**
 * avvia() del class diagram (RF_PZ_1, SD_UC_PZ_1):
 * crea e salva una nuova sessione nello stato `IN_SVOLGIMENTO` con da 5 a 20 esercizi.
 */
export async function avvia(
  parametri: ParametriAvvioSessione,
): Promise<SessioneStimolazioneDettaglio> {
  if (!isObjectIdValido(parametri.pazienteId)) {
    throw new Error("Identificativo paziente non valido.");
  }
  if (parametri.pianoId != null && !isObjectIdValido(parametri.pianoId)) {
    throw new Error("Identificativo piano di stimolazione non valido.");
  }
  if (!LIVELLI.includes(parametri.livelloDifficolta)) {
    throw new Error("Livello di difficoltà non valido: deve essere compreso tra 1 e 5.");
  }
  if (
    parametri.esercizi.length < NUMERO_ESERCIZI_MIN ||
    parametri.esercizi.length > NUMERO_ESERCIZI_MAX
  ) {
    throw new Error(
      `La sessione deve contenere da ${NUMERO_ESERCIZI_MIN} a ${NUMERO_ESERCIZI_MAX} esercizi.`,
    );
  }

  const documento = await SessioneStimolazione.create({
    paziente: new Types.ObjectId(parametri.pazienteId),
    piano: parametri.pianoId ? new Types.ObjectId(parametri.pianoId) : null,
    data: parametri.data ?? new Date(),
    stato: "IN_SVOLGIMENTO",
    punteggio: null,
    livelloDifficolta: parametri.livelloDifficolta,
    esercizi: parametri.esercizi.map((esercizio) => ({
      area: esercizio.area,
      tipo: esercizio.tipo,
      livelloDifficolta: esercizio.livelloDifficolta,
      quesito: esercizio.quesito,
      ...(esercizio.stimolo !== undefined ? { stimolo: esercizio.stimolo } : {}),
      ...(esercizio.memorizzazione !== undefined
        ? {
            memorizzazione: {
              elementi: [...esercizio.memorizzazione.elementi],
              secondi: esercizio.memorizzazione.secondi,
            },
          }
        : {}),
      opzioniRisposta: [...esercizio.opzioniRisposta],
      rispostaCorretta: esercizio.rispostaCorretta,
      aiuti: [...esercizio.aiuti],
      chiave: esercizio.chiave,
      risposte: [],
    })),
  });

  return mappaSessioneDettaglio(documento);
}

/**
 * salvaAvanzamento(risposta) del class diagram (RF_PZ_1, RNF_AFF_1):
 * registra in modo progressivo e cifrato la risposta a un esercizio mentre la sessione è
 * `IN_SVOLGIMENTO` e l'esercizio non è ancora concluso.
 */
export async function salvaAvanzamento(
  sessioneId: string,
  esercizioId: string | number,
  risposta: RispostaEsercizioInput,
): Promise<SessioneStimolazioneDettaglio> {
  const documento = await trovaSessioneOBattiErrore(sessioneId);
  verificaInSvolgimento(documento.stato as StatoSessione, "salvaAvanzamento");

  const indice = trovaIndiceEsercizio(documento.esercizi, esercizioId);
  const esercizio = documento.esercizi[indice];
  const risposteEsistenti = leggiRisposteSubdocumento(esercizio);

  if (isEsercizioConcluso(risposteEsistenti)) {
    throw new ErroreTransizioneSessione(
      "L'esercizio è già stato concluso e non accetta ulteriori risposte.",
      documento.stato as StatoSessione,
      "salvaAvanzamento",
    );
  }

  esercizio.set("risposte", [...risposteEsistenti, normalizzaRispostaInput(risposta)]);
  documento.markModified("esercizi");
  await documento.save();
  return mappaSessioneDettaglio(documento);
}

/**
 * salvaRisposteConfermate(risposte) del class diagram (UC_PZ_1 5.a4):
 * gestisce l'uscita volontaria (`IN_SVOLGIMENTO → INTERROTTA`), scartando eventuali bozze non
 * confermate (`confermata: false`) e persistendo cifrate solo le risposte confermate senza duplicati.
 */
export async function salvaRisposteConfermate(
  sessioneId: string,
  risposte: readonly RispostaDaSalvare[] = [],
): Promise<SessioneStimolazioneDettaglio> {
  const documento = await trovaSessioneOBattiErrore(sessioneId);
  verificaTransizione(documento.stato as StatoSessione, "INTERROTTA", "salvaRisposteConfermate");

  const confermatePerIndice: RispostaEsercizio[][] = documento.esercizi.map((esercizio) =>
    leggiRisposteSubdocumento(esercizio).filter((risposta) => risposta.confermata),
  );

  for (const voce of risposte) {
    const rispostaNormalizzata = normalizzaRispostaInput(voce.risposta);
    const indice = trovaIndiceEsercizio(documento.esercizi, voce.esercizioId);
    if (!rispostaNormalizzata.confermata) continue;

    const esistenti = confermatePerIndice[indice];
    if (!esistenti.some((risposta) => isStessaRisposta(risposta, rispostaNormalizzata))) {
      esistenti.push(rispostaNormalizzata);
    }
  }

  documento.esercizi.forEach((esercizio, indice) => {
    esercizio.set("risposte", confermatePerIndice[indice]);
  });
  documento.markModified("esercizi");
  documento.stato = "INTERROTTA";
  documento.set("punteggio", null);
  await documento.save();
  return mappaSessioneDettaglio(documento);
}
