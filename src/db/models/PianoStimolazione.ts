import mongoose, {
  Schema,
  model,
  models,
  type InferSchemaType,
  type Model,
  type Types,
} from "mongoose";
import {
  ESERCIZI_MAX,
  ESERCIZI_MIN,
  LIVELLO_MAX,
  LIVELLO_MIN,
  STATI_PIANO_STIMOLAZIONE,
  type PianoStimolazioneDettaglio,
  type StatoPianoStimolazione,
} from "@/lib/pianoStimolazione";

// Entity PianoStimolazione del class diagram: il piano di stimolazione cognitiva assegnato dal
// medico. Ciclo di vita (statechart): creazione → ATTIVO; ATTIVO ↔ SOSPESO con sospendi e
// riattiva; revisiona è ammessa solo da ATTIVO; elimina da ATTIVO o SOSPESO.
// I parametri clinici non sono dati sanitari cifrati: descrivono l'allenamento, non la salute.

const COLLEZIONE_SESSIONI_STIMOLAZIONE = "sessioniStimolazione";
const REGEX_ID = /^[a-f0-9]{24}$/i;

const intero = {
  validator: Number.isInteger,
  message: "{PATH} deve essere un numero intero.",
};

const pianoStimolazioneSchema = new Schema(
  {
    // unique: al massimo un piano per paziente (Paziente 0..1 PianoStimolazione).
    paziente: {
      type: Schema.Types.ObjectId,
      ref: "Paziente",
      required: true,
      unique: true,
    },
    stato: {
      type: String,
      enum: STATI_PIANO_STIMOLAZIONE,
      required: true,
      default: "ATTIVO",
    },
    livelloDifficolta: {
      type: Number,
      required: true,
      min: LIVELLO_MIN,
      max: LIVELLO_MAX,
      validate: intero,
    },
    numeroEsercizi: {
      type: Number,
      required: true,
      min: ESERCIZI_MIN,
      max: ESERCIZI_MAX,
      validate: intero,
    },
    dataCreazione: { type: Date, required: true, default: Date.now },
    dataUltimaRevisione: { type: Date, default: null },
  },
  { collection: "pianiStimolazione" },
);

export type PianoStimolazione = InferSchemaType<typeof pianoStimolazioneSchema>;

export const PianoStimolazione =
  (models.PianoStimolazione as Model<PianoStimolazione>) ??
  model<PianoStimolazione>("PianoStimolazione", pianoStimolazioneSchema);

type DocumentoPiano = PianoStimolazione & { _id: Types.ObjectId };

function aDettaglio(piano: DocumentoPiano): PianoStimolazioneDettaglio {
  return {
    id: String(piano._id),
    pazienteId: String(piano.paziente),
    stato: piano.stato as StatoPianoStimolazione,
    livelloDifficolta: piano.livelloDifficolta,
    numeroEsercizi: piano.numeroEsercizi,
    dataCreazione: piano.dataCreazione.toISOString(),
    dataUltimaRevisione: piano.dataUltimaRevisione
      ? piano.dataUltimaRevisione.toISOString()
      : null,
  };
}

function isIdValido(id: string): boolean {
  return REGEX_ID.test(id);
}

/**
 * getPiano (class diagram): restituisce il piano del paziente, in qualsiasi stato, oppure null
 * se il paziente non ne ha uno. L'associazione con il medico la verifica il chiamante.
 */
export async function getPiano(
  pazienteId: string,
): Promise<PianoStimolazioneDettaglio | null> {
  if (!isIdValido(pazienteId)) return null;
  const piano = await PianoStimolazione.findOne({
    paziente: pazienteId,
  }).lean<DocumentoPiano>();
  return piano ? aDettaglio(piano) : null;
}

/** getPianoAttivo (class diagram, SvolgiSessioneStimolazione): il piano solo se è ATTIVO, altrimenti null. */
export async function getPianoAttivo(
  pazienteId: string,
): Promise<PianoStimolazioneDettaglio | null> {
  if (!isIdValido(pazienteId)) return null;
  const piano = await PianoStimolazione.findOne({
    paziente: pazienteId,
    stato: "ATTIVO",
  }).lean<DocumentoPiano>();
  return piano ? aDettaglio(piano) : null;
}

/** isAttivo (class diagram): true se il paziente ha un piano nello stato ATTIVO. */
export async function isAttivo(pazienteId: string): Promise<boolean> {
  if (!isIdValido(pazienteId)) return false;
  return (
    (await PianoStimolazione.exists({
      paziente: pazienteId,
      stato: "ATTIVO",
    })) !== null
  );
}

/**
 * creaPiano (RF_MD_1): crea il piano del paziente nello stato ATTIVO. I parametri li valida il
 * chiamante con validaParametriPiano. Un secondo piano per lo stesso paziente fa fallire la
 * scrittura con errore 11000 (indice univoco): la route lo traduce in 409.
 */
export async function creaPiano(
  pazienteId: string,
  livelloDifficolta: number,
  numeroEsercizi: number,
): Promise<PianoStimolazioneDettaglio> {
  const piano = await PianoStimolazione.create({
    paziente: pazienteId,
    stato: "ATTIVO",
    livelloDifficolta,
    numeroEsercizi,
  });
  return aDettaglio(piano.toObject() as DocumentoPiano);
}

/**
 * revisiona (RF_MD_4): aggiorna i parametri e la data di ultima revisione. Transizione atomica:
 * il filtro richiede lo stato ATTIVO, quindi su un piano SOSPESO o inesistente non cambia nulla
 * e restituisce null (la route risponde 409, oppure 404 se getPiano è null).
 */
export async function revisiona(
  pazienteId: string,
  livelloDifficolta: number,
  numeroEsercizi: number,
): Promise<PianoStimolazioneDettaglio | null> {
  if (!isIdValido(pazienteId)) return null;
  const piano = await PianoStimolazione.findOneAndUpdate(
    { paziente: pazienteId, stato: "ATTIVO" },
    {
      $set: {
        livelloDifficolta,
        numeroEsercizi,
        dataUltimaRevisione: new Date(),
      },
    },
    { new: true, runValidators: true },
  ).lean<DocumentoPiano>();
  return piano ? aDettaglio(piano) : null;
}

/** Transizione di stato atomica: cambia lo stato solo se il piano è in quello di partenza. */
async function cambiaStato(
  pazienteId: string,
  da: StatoPianoStimolazione,
  a: StatoPianoStimolazione,
): Promise<PianoStimolazioneDettaglio | null> {
  if (!isIdValido(pazienteId)) return null;
  const piano = await PianoStimolazione.findOneAndUpdate(
    { paziente: pazienteId, stato: da },
    { $set: { stato: a } },
    { new: true },
  ).lean<DocumentoPiano>();
  return piano ? aDettaglio(piano) : null;
}

/** sospendi (RF_MD_5): ATTIVO → SOSPESO. Null se il piano non è ATTIVO (la route risponde 409). */
export async function sospendi(
  pazienteId: string,
): Promise<PianoStimolazioneDettaglio | null> {
  return cambiaStato(pazienteId, "ATTIVO", "SOSPESO");
}

/** riattiva (RF_MD_6): SOSPESO → ATTIVO. Null se il piano non è SOSPESO (la route risponde 409). */
export async function riattiva(
  pazienteId: string,
): Promise<PianoStimolazioneDettaglio | null> {
  return cambiaStato(pazienteId, "SOSPESO", "ATTIVO");
}

/**
 * elimina (RF_MD_10): elimina il piano del paziente, da ATTIVO o da SOSPESO, e imposta
 * `piano: null` sulle sue sessioni, che restano legate al paziente. Le sessioni si aggiornano
 * sulla collezione, senza importare il model di SessioneStimolazione. Restituisce false se il
 * paziente non aveva un piano.
 * Senza transazioni (MongoDB standalone) il piano si elimina per primo: se l'aggiornamento delle
 * sessioni fallisce, l'operazione si può ripetere senza ripristinare nulla, perché `piano: null`
 * si applica anche a quelle già scollegate.
 */
export async function elimina(pazienteId: string): Promise<boolean> {
  if (!isIdValido(pazienteId)) return false;
  const eliminato = await PianoStimolazione.findOneAndDelete({
    paziente: pazienteId,
  });
  if (!eliminato) return false;

  await mongoose.connection
    .collection(COLLEZIONE_SESSIONI_STIMOLAZIONE)
    .updateMany({ paziente: eliminato.paziente }, { $set: { piano: null } });
  return true;
}

/**
 * getStatiPiani: per l'elenco del medico, lo stato del piano di ciascun paziente indicato.
 * Nella mappa compaiono solo i pazienti che hanno un piano; gli id non validi si ignorano.
 */
export async function getStatiPiani(
  pazientiIds: string[],
): Promise<Record<string, StatoPianoStimolazione>> {
  const validi = pazientiIds.filter(isIdValido);
  if (validi.length === 0) return {};

  const piani = await PianoStimolazione.find({ paziente: { $in: validi } })
    .select("paziente stato")
    .lean<Array<{ paziente: Types.ObjectId; stato: string }>>();

  const stati: Record<string, StatoPianoStimolazione> = {};
  for (const piano of piani)
    stati[String(piano.paziente)] = piano.stato as StatoPianoStimolazione;
  return stati;
}
