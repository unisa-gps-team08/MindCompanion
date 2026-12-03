import { Types } from "mongoose";
import {
  LIVELLI,
  NUMERO_ESERCIZI_MAX,
  NUMERO_ESERCIZI_MIN,
} from "@/db/generatore/tipi";
import type { StatoSessione } from "@/lib/andamento";
import { verificaRisposta } from "./calcoli";
import {
  ErroreTransizioneSessione,
  isEsercizioConcluso,
  verificaInSvolgimento,
  verificaLivelloAiuto,
  verificaTransizione,
} from "./cicloVita";
import {
  isLivelloAiutoValido,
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
  toCompatibileDaSubdocumento,
  type DocumentoSessioneStimolazione,
  type EsercizioSubdocumentoCompatibile,
} from "./schema";

/**
 * Ingresso per `salvaAvanzamento`: mantiene la compatibilità con `RispostaEsercizioInput`
 * consentendo anche di omettere `corretta`, sempre verificata/calcolata tramite `verificaRisposta`.
 */
export type RispostaAvanzamentoInput = Omit<
  RispostaEsercizioInput,
  "corretta"
> & {
  corretta?: boolean;
};

function trovaIndiceEsercizio(
  esercizi: DocumentoSessioneStimolazione["esercizi"],
  identificatore: string | number,
): number {
  if (typeof identificatore === "number") {
    if (
      !Number.isInteger(identificatore) ||
      identificatore < 0 ||
      identificatore >= esercizi.length
    ) {
      throw new Error("Indice esercizio non valido per la sessione.");
    }
    return identificatore;
  }
  const perId = esercizi.findIndex(
    (esercizio) => esercizio._id?.toString() === identificatore,
  );
  if (perId !== -1) return perId;
  const perChiave = esercizi.findIndex(
    (esercizio) => esercizio.chiave === identificatore,
  );
  if (perChiave !== -1) return perChiave;
  throw new Error("Esercizio non trovato nella sessione.");
}

function isStessaRisposta(
  prima: RispostaEsercizio,
  seconda: RispostaEsercizio,
): boolean {
  return (
    prima.rispostaData === seconda.rispostaData &&
    prima.corretta === seconda.corretta &&
    prima.livelloAiuto === seconda.livelloAiuto &&
    prima.confermata === seconda.confermata &&
    prima.dataOra.getTime() === seconda.dataOra.getTime()
  );
}

function validaECalcolaRisposta(
  esercizio: EsercizioSubdocumentoCompatibile,
  risposteEsistenti: readonly RispostaEsercizio[],
  risposta: RispostaAvanzamentoInput,
  stato: StatoSessione,
  operazione: string,
): RispostaEsercizio {
  if (typeof risposta.rispostaData !== "string") {
    throw new Error("Il campo rispostaData deve essere una stringa.");
  }
  if (
    risposta.corretta !== undefined &&
    typeof risposta.corretta !== "boolean"
  ) {
    throw new Error("Il campo corretta deve essere booleano.");
  }
  if (!isLivelloAiutoValido(risposta.livelloAiuto)) {
    throw new Error("Il livelloAiuto deve essere compreso tra 0 e 2.");
  }
  if (typeof risposta.confermata !== "boolean") {
    throw new Error("Il campo confermata deve essere booleano.");
  }

  verificaLivelloAiuto(
    risposteEsistenti,
    risposta.livelloAiuto,
    stato,
    operazione,
  );

  const correttaEffettiva = verificaRisposta(
    toCompatibileDaSubdocumento(esercizio),
    risposta.rispostaData,
  );
  if (
    risposta.corretta !== undefined &&
    risposta.corretta !== correttaEffettiva
  ) {
    throw new Error(
      "Il campo corretta non è coerente con la risposta fornita per l'esercizio.",
    );
  }

  return normalizzaRispostaInput({
    rispostaData: risposta.rispostaData,
    corretta: correttaEffettiva,
    livelloAiuto: risposta.livelloAiuto,
    confermata: risposta.confermata,
    dataOra: risposta.dataOra,
  });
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
    throw new Error(
      "Livello di difficoltà non valido: deve essere compreso tra 1 e 5.",
    );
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
      ...(esercizio.stimolo !== undefined
        ? { stimolo: esercizio.stimolo }
        : {}),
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
 * `IN_SVOLGIMENTO` e l'esercizio non è ancora concluso, verificando che `livelloAiuto` rispetti
 * gli errori confermati precedenti e che `corretta` sia coerente con `verificaRisposta`.
 */
export async function salvaAvanzamento(
  sessioneId: string,
  esercizioId: string | number,
  risposta: RispostaAvanzamentoInput,
): Promise<SessioneStimolazioneDettaglio> {
  const documento = await trovaSessioneOBattiErrore(sessioneId);
  const stato = documento.stato as StatoSessione;
  verificaInSvolgimento(stato, "salvaAvanzamento");

  const indice = trovaIndiceEsercizio(documento.esercizi, esercizioId);
  const esercizio = documento.esercizi[indice];
  const risposteEsistenti = leggiRisposteSubdocumento(esercizio);

  if (isEsercizioConcluso(risposteEsistenti)) {
    throw new ErroreTransizioneSessione(
      "L'esercizio è già stato concluso e non accetta ulteriori risposte.",
      stato,
      "salvaAvanzamento",
    );
  }

  const rispostaNormalizzata = validaECalcolaRisposta(
    esercizio,
    risposteEsistenti,
    risposta,
    stato,
    "salvaAvanzamento",
  );
  esercizio.set("risposte", [...risposteEsistenti, rispostaNormalizzata]);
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
  const stato = documento.stato as StatoSessione;
  verificaTransizione(stato, "INTERROTTA", "salvaRisposteConfermate");

  const confermatePerIndice: RispostaEsercizio[][] = documento.esercizi.map(
    (esercizio) =>
      leggiRisposteSubdocumento(esercizio).filter(
        (risposta) => risposta.confermata,
      ),
  );

  for (const voce of risposte) {
    const rispostaNormalizzata = normalizzaRispostaInput(voce.risposta);
    const indice = trovaIndiceEsercizio(documento.esercizi, voce.esercizioId);
    if (!rispostaNormalizzata.confermata) continue;

    const esistenti = confermatePerIndice[indice];
    if (
      esistenti.some((risposta) =>
        isStessaRisposta(risposta, rispostaNormalizzata),
      )
    ) {
      continue;
    }
    if (isEsercizioConcluso(esistenti)) {
      throw new ErroreTransizioneSessione(
        "L'esercizio è già stato concluso e non accetta ulteriori risposte.",
        stato,
        "salvaRisposteConfermate",
      );
    }
    const rispostaValidata = validaECalcolaRisposta(
      documento.esercizi[indice],
      esistenti,
      rispostaNormalizzata,
      stato,
      "salvaRisposteConfermate",
    );
    esistenti.push(rispostaValidata);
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
