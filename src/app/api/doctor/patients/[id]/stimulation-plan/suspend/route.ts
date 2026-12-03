import { connectDB } from "@/db/connect";
import { Paziente } from "@/db/models/Paziente";
import { sospendi } from "@/db/models/PianoStimolazione";
import { richiediRuolo } from "@/lib/autorizzazione";

// Stesso 403 per id non valido, paziente inesistente o non associato al medico: non rivela l'esistenza.
const MESSAGGIO_PAZIENTE_NON_ASSOCIATO =
  "Accesso negato: il paziente non è associato al tuo profilo.";
const MESSAGGIO_PIANO_NON_ATTIVO =
  "Solo un piano di stimolazione attivo può essere sospeso.";
const INTESTAZIONI_NO_CACHE = { "Cache-Control": "no-store" };
const REGEX_ID = /^[a-f0-9]{24}$/i;

type Contesto = { params: Promise<{ id: string }> };

function rispostaJson(corpo: object, status: number): Response {
  return Response.json(corpo, { status, headers: INTESTAZIONI_NO_CACHE });
}

/**
 * SospensionePianoStimolazioneControl (RF_MD_5, SC_MD_4, statechart del piano):
 * il medico associato sospende il piano di stimolazione attivo del paziente (ATTIVO → SOSPESO).
 * Risponde 409 se il paziente non ha un piano attivo (piano già sospeso o assente).
 */
export async function POST(_request: Request, { params }: Contesto) {
  try {
    const { utente, risposta } = await richiediRuolo("MEDICO");
    if (risposta) return risposta;

    const { id } = await params;
    if (!REGEX_ID.test(id)) {
      return rispostaJson({ errore: MESSAGGIO_PAZIENTE_NON_ASSOCIATO }, 403);
    }

    await connectDB();
    const associato = await Paziente.exists({ _id: id, medico: utente._id });
    if (!associato) {
      return rispostaJson({ errore: MESSAGGIO_PAZIENTE_NON_ASSOCIATO }, 403);
    }

    const piano = await sospendi(id);
    if (!piano) {
      return rispostaJson({ errore: MESSAGGIO_PIANO_NON_ATTIVO }, 409);
    }

    return rispostaJson({ piano }, 200);
  } catch {
    return rispostaJson(
      { errore: "Servizio non disponibile, riprova più tardi." },
      503,
    );
  }
}
