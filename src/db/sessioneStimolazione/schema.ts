import mongoose, {
  Schema,
  Types,
  type HydratedDocument,
  type InferSchemaType,
  type Model,
} from "mongoose";
import {
  AREE_COGNITIVE,
  LIVELLI,
  NUMERO_ESERCIZI_MAX,
  NUMERO_ESERCIZI_MIN,
  TIPI_ESERCIZIO,
  type AreaCognitiva,
  type Livello,
  type TipoEsercizio,
} from "@/db/generatore/tipi";
import { STATI_SESSIONE } from "@/lib/andamento";
import {
  calcolaPunteggio,
  getAiuto,
  haRispostaUnivoca,
  verificaRisposta,
  type EsercizioCompatibile,
} from "./calcoli";
import {
  cifraListaRisposte,
  cifraPunteggio,
  decifraListaRisposte,
  decifraPunteggio,
  type RispostaEsercizio,
} from "./crittografiaSessione";

const OPZIONI_GETTER = {
  toJSON: { getters: true },
  toObject: { getters: true },
};

/** Elementi di memorizzazione (solo area MEMORIA) incorporati in `Esercizio`. */
const memorizzazioneSchema = new Schema(
  {
    elementi: {
      type: [String],
      required: true,
      validate: {
        validator: (elementi: unknown[]) => elementi.length >= 1,
        message: "La memorizzazione deve contenere almeno un elemento.",
      },
    },
    secondi: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

export type MetodiEsercizio = {
  verificaRisposta(risposta: string): boolean;
  getAiuto(livelloAiuto: number): string | undefined;
  haRispostaUnivoca(): boolean;
};

/**
 * Esercizio incorporato in `SessioneStimolazione`: campi del class diagram + Generatore `#87`,
 * con `risposte` cifrate tramite getter/setter AES-256 (RNF_FUN_4).
 */
const esercizioSchema = new Schema(
  {
    area: { type: String, enum: AREE_COGNITIVE, required: true },
    tipo: { type: String, enum: TIPI_ESERCIZIO, required: true },
    livelloDifficolta: { type: Number, enum: LIVELLI, required: true },
    quesito: { type: String, required: true },
    stimolo: { type: String, required: false },
    memorizzazione: {
      type: memorizzazioneSchema,
      required: false,
      default: undefined,
    },
    opzioniRisposta: {
      type: [String],
      required: true,
      validate: {
        validator: (opzioni: unknown[]) => opzioni.length >= 2,
        message: "Ogni esercizio deve avere almeno 2 opzioni di risposta.",
      },
    },
    rispostaCorretta: { type: String, required: true },
    aiuti: {
      type: [String],
      required: true,
      validate: {
        validator: (aiuti: unknown[]) => aiuti.length === 2,
        message: "Ogni esercizio deve avere esattamente 2 aiuti progressivi.",
      },
    },
    chiave: { type: String, required: true, trim: true, minlength: 1 },
    risposte: {
      type: [String],
      default: [],
      set: cifraListaRisposte,
      get: decifraListaRisposte,
    },
  },
  { ...OPZIONI_GETTER },
);

export type DatiEsercizioSchema = InferSchemaType<typeof esercizioSchema> & {
  _id: Types.ObjectId;
};
export type SubdocumentoEsercizio = HydratedDocument<
  DatiEsercizioSchema,
  MetodiEsercizio
>;

export type EsercizioSubdocumentoCompatibile = Pick<
  DatiEsercizioSchema,
  | "area"
  | "tipo"
  | "livelloDifficolta"
  | "quesito"
  | "stimolo"
  | "memorizzazione"
  | "opzioniRisposta"
  | "rispostaCorretta"
  | "aiuti"
  | "chiave"
>;

/** Converte un subdocumento esercizio Mongoose nel contratto `EsercizioCompatibile` per il Generatore. */
export function toCompatibileDaSubdocumento(
  doc: EsercizioSubdocumentoCompatibile,
): EsercizioCompatibile {
  return {
    area: doc.area as AreaCognitiva,
    tipo: doc.tipo as TipoEsercizio,
    livelloDifficolta: doc.livelloDifficolta as Livello,
    quesito: doc.quesito,
    stimolo: doc.stimolo,
    memorizzazione: doc.memorizzazione,
    opzioniRisposta: doc.opzioniRisposta,
    rispostaCorretta: doc.rispostaCorretta,
    aiuti: doc.aiuti,
    chiave: doc.chiave,
  };
}

esercizioSchema.methods.verificaRisposta = function (
  this: SubdocumentoEsercizio,
  risposta: string,
): boolean {
  return verificaRisposta(toCompatibileDaSubdocumento(this), risposta);
};

esercizioSchema.methods.getAiuto = function (
  this: SubdocumentoEsercizio,
  livelloAiuto: number,
): string | undefined {
  return getAiuto(toCompatibileDaSubdocumento(this), livelloAiuto);
};

esercizioSchema.methods.haRispostaUnivoca = function (
  this: SubdocumentoEsercizio,
): boolean {
  return haRispostaUnivoca(toCompatibileDaSubdocumento(this));
};

export type MetodiSessioneStimolazione = {
  calcolaPunteggio(): number;
};

const sessioneStimolazioneSchema = new Schema(
  {
    paziente: { type: Schema.Types.ObjectId, ref: "Paziente", required: true },
    piano: {
      type: Schema.Types.ObjectId,
      ref: "PianoStimolazione",
      default: null,
    },
    data: { type: Date, required: true, default: Date.now },
    stato: {
      type: String,
      enum: STATI_SESSIONE,
      required: true,
      default: "IN_SVOLGIMENTO",
    },
    punteggio: {
      type: String,
      default: null,
      set: cifraPunteggio,
      get: decifraPunteggio,
    },
    livelloDifficolta: { type: Number, enum: LIVELLI, required: true },
    esercizi: {
      type: [esercizioSchema],
      required: true,
      validate: {
        validator: (esercizi: unknown[]) =>
          esercizi.length >= NUMERO_ESERCIZI_MIN &&
          esercizi.length <= NUMERO_ESERCIZI_MAX,
        message: `La sessione deve contenere da ${NUMERO_ESERCIZI_MIN} a ${NUMERO_ESERCIZI_MAX} esercizi.`,
      },
    },
  },
  { collection: "sessioniStimolazione", ...OPZIONI_GETTER },
);

sessioneStimolazioneSchema.index({ paziente: 1, data: -1 });

export type SessioneStimolazioneSchema = InferSchemaType<
  typeof sessioneStimolazioneSchema
>;
export type DocumentoSessioneStimolazione = HydratedDocument<
  SessioneStimolazioneSchema,
  MetodiSessioneStimolazione
>;

/** Legge e decifra tramite Servizio Crittografia le risposte dal valore raw del subdocumento. */
export function leggiRisposteSubdocumento(esercizio: {
  get(path: string, type?: unknown, options?: { getters?: boolean }): unknown;
}): RispostaEsercizio[] {
  return decifraListaRisposte(
    esercizio.get("risposte", null, { getters: false }),
  );
}

sessioneStimolazioneSchema.methods.calcolaPunteggio = function (
  this: DocumentoSessioneStimolazione,
): number {
  const eserciziDecifrati = this.esercizi.map((esercizio) => ({
    risposte: leggiRisposteSubdocumento(esercizio),
  }));
  return calcolaPunteggio(eserciziDecifrati);
};

export const SessioneStimolazione =
  (mongoose.models.SessioneStimolazione as Model<
    SessioneStimolazioneSchema,
    Record<string, never>,
    MetodiSessioneStimolazione
  >) ??
  mongoose.model<
    SessioneStimolazioneSchema,
    Model<
      SessioneStimolazioneSchema,
      Record<string, never>,
      MetodiSessioneStimolazione
    >
  >("SessioneStimolazione", sessioneStimolazioneSchema);
