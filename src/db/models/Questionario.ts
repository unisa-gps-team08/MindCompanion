import {
  Schema,
  Types,
  model,
  models,
  type InferSchemaType,
  type Model,
} from "mongoose";
import { cifra, decifra } from "@/db/crittografia";
import {
  STATI_QUESTIONARIO,
  TIPI_QUESTIONARIO,
  type DomandaQuestionario,
  type RiepilogoQuestionario,
  type StatoQuestionario,
  type TipoQuestionario,
} from "@/lib/questionario";

// Setter e getter dei campi sanitari: si cifra in scrittura e si decifra in lettura (RNF_FUN_4).
// Gli array vanno assegnati per intero: un push() salterebbe il setter.
function cifraTesto(valore: string | null | undefined) {
  return valore == null ? valore : cifra(valore);
}
function decifraTesto(valore: string | null | undefined) {
  return valore == null ? valore : decifra(valore);
}
function cifraLista(valori: string[] | null | undefined) {
  return valori == null ? valori : valori.map(cifra);
}
function decifraLista(valori: string[] | null | undefined) {
  return valori == null ? valori : Array.from(valori, decifra);
}

const OPZIONI_GETTER = {
  toJSON: { getters: true },
  toObject: { getters: true },
};

/** Domanda incorporata nel questionario (SDD 4.2): testo, obbligatoria e opzioni. */
const domandaSchema = new Schema(
  {
    testo: { type: String, required: true },
    obbligatoria: { type: Boolean, required: true },
    // Assenti per le domande a risposta libera.
    opzioni: { type: [String], default: undefined },
  },
  { _id: false },
);

const questionarioSchema = new Schema(
  {
    tipo: { type: String, enum: TIPI_QUESTIONARIO, required: true },
    stato: {
      type: String,
      enum: STATI_QUESTIONARIO,
      required: true,
      default: "CREATO",
    },
    domande: {
      type: [domandaSchema],
      validate: {
        validator: (domande: unknown[]) => domande.length > 0,
        message: "Il questionario deve contenere almeno una domanda.",
      },
    },
    risposte: {
      type: [String],
      default: undefined,
      set: cifraLista,
      get: decifraLista,
    },
    bozzaRisposte: {
      type: [String],
      default: undefined,
      set: cifraLista,
      get: decifraLista,
    },
    nota: { type: String, set: cifraTesto, get: decifraTesto },
    dataCreazione: { type: Date, required: true, default: Date.now },
    dataInvio: { type: Date, default: null },
    dataCompletamento: { type: Date, default: null },
    // Medico (informativo) o nutrizionista (alimentare) che lo crea.
    autore: { type: Schema.Types.ObjectId, ref: "Utente", required: true },
    paziente: { type: Schema.Types.ObjectId, ref: "Paziente", required: true },
    // Tutore scelto o, se il paziente non ha tutori, il paziente stesso (RF_MD_9, RF_NT_3).
    destinatari: {
      type: [{ type: Schema.Types.ObjectId, ref: "Utente" }],
      default: [],
    },
  },
  { collection: "questionari", ...OPZIONI_GETTER },
);

export type Questionario = InferSchemaType<typeof questionarioSchema>;

export const Questionario =
  (models.Questionario as Model<Questionario>) ??
  model<Questionario>("Questionario", questionarioSchema);

type DocumentoRiepilogo = {
  _id: Types.ObjectId;
  stato: StatoQuestionario;
  domande: unknown[];
  dataCreazione: Date;
  dataInvio?: Date | null;
  dataCompletamento?: Date | null;
};

function mappaRiepilogo(documento: DocumentoRiepilogo): RiepilogoQuestionario {
  return {
    id: documento._id.toString(),
    stato: documento.stato,
    numeroDomande: documento.domande.length,
    dataCreazione: documento.dataCreazione.toISOString(),
    dataInvio: documento.dataInvio ? documento.dataInvio.toISOString() : null,
    dataCompletamento: documento.dataCompletamento
      ? documento.dataCompletamento.toISOString()
      : null,
  };
}

/**
 * creaQuestionario (RF_MD_7, RF_NT_3; statechart: evento creaQuestionario): salva il questionario
 * in stato CREATO e ne restituisce l'id. Domande e associazione con il paziente le verifica il
 * chiamante.
 */
export async function creaQuestionario(
  tipo: TipoQuestionario,
  autoreId: string,
  pazienteId: string,
  domande: DomandaQuestionario[],
): Promise<string> {
  const questionario = await Questionario.create({
    tipo,
    autore: autoreId,
    paziente: pazienteId,
    domande,
  });
  return questionario._id.toString();
}

/**
 * invia (RF_MD_9, RF_NT_3; statechart: Creato → Da completare): imposta destinatari, stato
 * DA_COMPLETARE e data di invio. L'aggiornamento è condizionato allo stato CREATO, così un
 * questionario già inviato non cambia nemmeno con due richieste contemporanee.
 * Restituisce false se il questionario non esiste, non è del paziente o non è più in CREATO.
 */
export async function invia(
  questionarioId: string,
  pazienteId: string,
  tipo: TipoQuestionario,
  destinatari: string[],
): Promise<boolean> {
  const esito = await Questionario.updateOne(
    { _id: questionarioId, paziente: pazienteId, tipo, stato: "CREATO" },
    { $set: { stato: "DA_COMPLETARE", dataInvio: new Date(), destinatari } },
  );
  return esito.modifiedCount === 1;
}

/** Vero se il questionario esiste, è del paziente indicato ed è del tipo indicato. */
export async function esisteQuestionario(
  questionarioId: string,
  pazienteId: string,
  tipo: TipoQuestionario,
): Promise<boolean> {
  return (
    (await Questionario.exists({
      _id: questionarioId,
      paziente: pazienteId,
      tipo,
    })) !== null
  );
}

/**
 * Elenco dei questionari di un tipo per il paziente, dal più recente, con stato e date.
 * Non legge risposte, bozza e nota: sono dati sanitari che l'elenco non mostra.
 */
export async function elencoQuestionari(
  pazienteId: string,
  tipo: TipoQuestionario,
): Promise<RiepilogoQuestionario[]> {
  const documenti = await Questionario.find({ paziente: pazienteId, tipo })
    .select("stato domande dataCreazione dataInvio dataCompletamento")
    .sort({ dataCreazione: -1 })
    .lean<DocumentoRiepilogo[]>();
  return documenti.map(mappaRiepilogo);
}
