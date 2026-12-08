import {
  Schema,
  Types,
  model,
  models,
  type InferSchemaType,
  type Model,
} from "mongoose";
import { cifra, decifra } from "@/db/crittografia";
import { Utente } from "@/db/models/Utente";
import { risposteVuote, type QuestionarioDaCompilare } from "@/lib/compilazioneQuestionario";
import {
  STATI_QUESTIONARIO,
  TIPI_QUESTIONARIO,
  type DestinatarioQuestionario,
  type DomandaQuestionario,
  type RiepilogoQuestionario,
  type RisposteQuestionario,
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
    // Tutori associati al paziente o, se non ce ne sono, il paziente stesso (RF_MD_9,
    // RF_NT_3): vale la prima compilazione inviata.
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
  tipo: TipoQuestionario;
  stato: StatoQuestionario;
  domande: unknown[];
  dataCreazione: Date;
  dataInvio?: Date | null;
  dataCompletamento?: Date | null;
};

function mappaRiepilogo(documento: DocumentoRiepilogo): RiepilogoQuestionario {
  return {
    id: documento._id.toString(),
    tipo: documento.tipo,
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
    .select("tipo stato domande dataCreazione dataInvio dataCompletamento")
    .sort({ dataCreazione: -1 })
    .lean<DocumentoRiepilogo[]>();
  return documenti.map(mappaRiepilogo);
}

const PATTERN_OBJECT_ID = /^[0-9a-fA-F]{24}$/;
const TIPO_INFORMATIVO: TipoQuestionario = "QUESTIONARIO_INFORMATIVO";

type FiltroTipiQuestionario = TipoQuestionario | readonly TipoQuestionario[];

function filtroTipo(tipi: FiltroTipiQuestionario) {
  return typeof tipi === "string" ? tipi : { $in: [...tipi] };
}

// Questionario che il destinatario può ancora compilare: inviato a lui, non completato.
function filtroCompilabile(questionarioId: string, destinatarioId: string, tipi: FiltroTipiQuestionario) {
  return {
    _id: new Types.ObjectId(questionarioId),
    tipo: filtroTipo(tipi),
    destinatari: new Types.ObjectId(destinatarioId),
    stato: "DA_COMPLETARE" as const,
  };
}

const sonoIdValidi = (...id: string[]) => id.every((valore) => PATTERN_OBJECT_ID.test(valore));

type DomandaSalvata = { testo: string; obbligatoria: boolean; opzioni?: string[] | null };

// Domande come le vede la View: le opzioni compaiono solo nelle domande a scelta multipla.
function mappaDomande(domande: Iterable<DomandaSalvata>): DomandaQuestionario[] {
  return Array.from(domande, (domanda) => ({
    testo: domanda.testo,
    obbligatoria: domanda.obbligatoria,
    ...(domanda.opzioni && domanda.opzioni.length > 0 ? { opzioni: Array.from(domanda.opzioni) } : {}),
  }));
}

// Nome, cognome e ruolo dei destinatari, nell'ordine dell'invio. Sono dati anagrafici, in chiaro.
async function leggiDestinatari(idDestinatari: readonly Types.ObjectId[]): Promise<DestinatarioQuestionario[]> {
  const utenti = await Utente.find({ _id: { $in: idDestinatari } })
    .select("nome cognome ruolo")
    .lean<{ _id: Types.ObjectId; nome: string; cognome: string; ruolo: string }[]>();
  const perId = new Map(utenti.map((utente) => [utente._id.toString(), utente]));
  return idDestinatari.flatMap((id) => {
    const utente = perId.get(id.toString());
    if (!utente) return [];
    // Un utente eliminato dopo l'invio non compare tra i destinatari.
    const ruolo = utente.ruolo === "TUTORE" || utente.ruolo === "PAZIENTE" ? utente.ruolo : null;
    return ruolo ? [{ id: utente._id.toString(), nome: utente.nome, cognome: utente.cognome, ruolo }] : [];
  });
}

/**
 * getRisposte (RF_MD_8, RF_NT_2; class diagram: Questionario.getRisposte(pazienteId)): domande,
 * risposte definitive decifrate, date e destinatari di un questionario COMPLETATO del paziente.
 * Restituisce null se l'id non è valido o il questionario non esiste, non è del paziente, non è
 * del tipo indicato o non è ancora completato. Non legge mai la bozza: resta visibile solo a chi
 * compila.
 */
export async function getRisposte(
  questionarioId: string,
  pazienteId: string,
  tipo: TipoQuestionario,
): Promise<RisposteQuestionario | null> {
  if (!sonoIdValidi(questionarioId, pazienteId)) return null;

  const documento = await Questionario.findOne({
    _id: new Types.ObjectId(questionarioId),
    paziente: new Types.ObjectId(pazienteId),
    tipo,
    stato: "COMPLETATO",
  }).select("domande risposte dataInvio dataCompletamento destinatari");
  if (!documento) return null;

  const domande = mappaDomande(documento.domande);
  // I getter decifrano le risposte in lettura (RNF_FUN_4).
  const risposte = documento.risposte ? Array.from(documento.risposte) : [];
  return {
    id: documento._id.toString(),
    domande,
    risposte: domande.map((_, indice) => risposte[indice] ?? ""),
    dataInvio: documento.dataInvio ? documento.dataInvio.toISOString() : null,
    dataCompletamento: documento.dataCompletamento ? documento.dataCompletamento.toISOString() : null,
    destinatari: await leggiDestinatari(documento.destinatari),
  };
}

/**
 * leggiQuestionarioDestinatario (RF_TT_8, RF_PZ_4, RF_PZ_5): domande e ultima bozza decifrata,
 * leggiQuestionarioDestinatario (RF_TT_8, RF_TT_5, RF_PZ_4): domande e ultima bozza decifrata,
 * oppure le risposte inviate se il questionario è già COMPLETATO. Restituisce null se l'id non è
 * valido, il questionario non esiste, non rientra nei tipi richiesti, non è stato inviato o
 * l'utente non è tra i destinatari: il chiamante risponde 403 in tutti questi casi, senza distinguerli.
 */
export async function leggiQuestionarioDestinatario(
  questionarioId: string,
  destinatarioId: string,
  tipi: FiltroTipiQuestionario = TIPO_INFORMATIVO,
): Promise<QuestionarioDaCompilare | null> {
  if (!sonoIdValidi(questionarioId, destinatarioId)) return null;

  const documento = await Questionario.findOne({
    _id: new Types.ObjectId(questionarioId),
    tipo: filtroTipo(tipi),
    destinatari: new Types.ObjectId(destinatarioId),
    stato: { $in: ["DA_COMPLETARE", "COMPLETATO"] },
  });
  if (!documento) return null;

  const domande = mappaDomande(documento.domande);
  // I getter decifrano le risposte in lettura (RNF_FUN_4).
  const salvate = documento.stato === "COMPLETATO" ? documento.risposte : documento.bozzaRisposte;
  const risposte = salvate ? Array.from(salvate) : [];
  // Una bozza più corta delle domande (o assente) si completa con risposte vuote.
  const base = risposteVuote(domande);

  return {
    id: documento._id.toString(),
    tipo: documento.tipo as TipoQuestionario,
    pazienteId: documento.paziente.toString(),
    stato: documento.stato as StatoQuestionario,
    domande,
    risposte: base.map((vuota, indice) => risposte[indice] ?? vuota),
    dataInvio: documento.dataInvio ? documento.dataInvio.toISOString() : null,
    dataCompletamento: documento.dataCompletamento ? documento.dataCompletamento.toISOString() : null,
  };
}

/**
 * elencoQuestionariDestinatario (RF_TT_8, RF_PZ_4, RF_PZ_5): questionari dei tipi richiesti sul
 * elencoQuestionariDestinatario (RF_TT_8, RF_TT_5, RF_PZ_4): questionari dei tipi richiesti sul
 * paziente inviati al destinatario, dal più recente. Non legge risposte né bozza.
 */
export async function elencoQuestionariDestinatario(
  destinatarioId: string,
  pazienteId: string,
  tipi: FiltroTipiQuestionario = TIPO_INFORMATIVO,
): Promise<RiepilogoQuestionario[]> {
  if (!sonoIdValidi(destinatarioId, pazienteId)) return [];

  const documenti = await Questionario.find({
    paziente: new Types.ObjectId(pazienteId),
    tipo: filtroTipo(tipi),
    destinatari: new Types.ObjectId(destinatarioId),
    stato: { $in: ["DA_COMPLETARE", "COMPLETATO"] },
  })
    .select("tipo stato domande dataCreazione dataInvio dataCompletamento")
    .sort({ dataInvio: -1 })
    .lean<DocumentoRiepilogo[]>();
  return documenti.map(mappaRiepilogo);
}

/**
 * salvaBozzaRisposte (RF_TT_8 passi 5.a1-5.a2, RF_PZ_4, RF_PZ_5): salva le risposte cifrate come
 * salvaBozzaRisposte (RF_TT_8 passi 5.a1-5.a2, RF_TT_5, RF_PZ_4): salva le risposte cifrate come
 * bozza; lo stato resta DA_COMPLETARE. La bozza è unica e condivisa tra i destinatari. Restituisce
 * false se il questionario non è più compilabile, per esempio perché è stato completato nel
 * frattempo. Le risposte si cifrano qui in modo esplicito: cifra() non cifra due volte, quindi il
 * setter dello schema, se interviene, non cambia il risultato.
 */
export async function salvaBozzaRisposte(
  questionarioId: string,
  destinatarioId: string,
  risposte: string[],
  tipi: FiltroTipiQuestionario = TIPO_INFORMATIVO,
): Promise<boolean> {
  if (!sonoIdValidi(questionarioId, destinatarioId)) return false;

  const esito = await Questionario.updateOne(filtroCompilabile(questionarioId, destinatarioId, tipi), {
    $set: { bozzaRisposte: risposte.map((risposta) => cifra(risposta)) },
  });
  return esito.matchedCount === 1;
}

/**
 * completaQuestionario (RF_TT_8 passi 6-7, RF_PZ_4, RF_PZ_5; statechart: Da completare →
 * completaQuestionario (RF_TT_8 passi 6-7, RF_TT_5, RF_PZ_4; statechart: Da completare →
 * Completato): salva le risposte cifrate, imposta stato COMPLETATO e data di completamento ed
 * elimina la bozza. L'aggiornamento è condizionato allo stato DA_COMPLETARE: con due invii
 * contemporanei vince uno solo, l'altro riceve false e il chiamante risponde 409 (6.a1-6.a2).
 */
export async function completaQuestionario(
  questionarioId: string,
  destinatarioId: string,
  risposte: string[],
  tipi: FiltroTipiQuestionario = TIPO_INFORMATIVO,
): Promise<boolean> {
  if (!sonoIdValidi(questionarioId, destinatarioId)) return false;

  const esito = await Questionario.updateOne(filtroCompilabile(questionarioId, destinatarioId, tipi), {
    $set: {
      risposte: risposte.map((risposta) => cifra(risposta)),
      stato: "COMPLETATO",
      dataCompletamento: new Date(),
    },
    $unset: { bozzaRisposte: "" },
  });
  return esito.modifiedCount === 1;
}
