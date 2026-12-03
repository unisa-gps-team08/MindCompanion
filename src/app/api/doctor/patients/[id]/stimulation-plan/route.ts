import { connectDB } from "@/db/connect";
import { Paziente } from "@/db/models/Paziente";
import {
  PianoStimolazione,
  creaPiano,
  elimina,
  getPiano,
  revisiona,
} from "@/db/models/PianoStimolazione";
import { richiediRuolo, type EsitoAutorizzazione } from "@/lib/autorizzazione";
import { validaParametriPiano } from "@/lib/pianoStimolazione";

// Stesso 403 per id non valido, paziente inesistente o non associato al medico: non rivela l'esistenza.
const MESSAGGIO_PAZIENTE_NON_ASSOCIATO =
  "Accesso negato: il paziente non è associato al tuo profilo.";
const MESSAGGIO_PIANO_ESISTENTE =
  "Il paziente ha già un piano di stimolazione.";
const MESSAGGIO_PIANO_ASSENTE =
  "Il paziente non ha ancora un piano di stimolazione.";
const MESSAGGIO_PIANO_SOSPESO =
  "Il piano di stimolazione è sospeso: riattivalo prima di modificarne i parametri.";
const MESSAGGIO_CAMPI_NON_VALIDI =
  "Compila correttamente tutti i parametri obbligatori prima di confermare.";
const INTESTAZIONI_NO_CACHE = { "Cache-Control": "no-store" };
const REGEX_ID = /^[a-f0-9]{24}$/i;

type Contesto = { params: Promise<{ id: string }> };
type UtenteMedico = NonNullable<EsitoAutorizzazione["utente"]>;
type EsitoAccesso =
  | { risposta: Response }
  | { risposta?: undefined; utente: UtenteMedico; pazienteId: string };

function rispostaJson(corpo: object, status: number): Response {
  return Response.json(corpo, { status, headers: INTESTAZIONI_NO_CACHE });
}

const risposta403 = () =>
  rispostaJson({ errore: MESSAGGIO_PAZIENTE_NON_ASSOCIATO }, 403);
const risposta503 = () =>
  rispostaJson({ errore: "Servizio non disponibile, riprova più tardi." }, 503);

// Due richieste quasi contemporanee possono superare il controllo preventivo: l'indice univoco le blocca.
function isChiaveDuplicata(errore: unknown): boolean {
  return (
    typeof errore === "object" &&
    errore !== null &&
    "code" in errore &&
    errore.code === 11000
  );
}

// Verifica ruolo MEDICO, formato ObjectId e associazione medico–paziente (RNF_FUN_3, RF_AD_8).
async function verificaAccessoPaziente(
  params: Contesto["params"],
): Promise<EsitoAccesso> {
  const { utente, risposta } = await richiediRuolo("MEDICO");
  if (risposta) return { risposta };

  const { id } = await params;
  if (!REGEX_ID.test(id)) return { risposta: risposta403() };

  await connectDB();
  const associato = await Paziente.exists({ _id: id, medico: utente._id });
  if (!associato) return { risposta: risposta403() };

  return { utente, pazienteId: id };
}

/**
 * Legge il piano di stimolazione del paziente associato al medico (UC_MD_2 passo 4).
 * Restituisce 404 con `pianoAssente: true` se il paziente non ha ancora un piano.
 */
export async function GET(_request: Request, { params }: Contesto) {
  try {
    const accesso = await verificaAccessoPaziente(params);
    if (accesso.risposta) return accesso.risposta;

    const piano = await getPiano(accesso.pazienteId);
    if (!piano) {
      return rispostaJson(
        { errore: MESSAGGIO_PIANO_ASSENTE, pianoAssente: true },
        404,
      );
    }

    return rispostaJson({ piano }, 200);
  } catch {
    return risposta503();
  }
}

/**
 * CreazionePianoStimolazioneControl (RF_MD_1, UC_MD_2):
 * il medico associato crea il piano di stimolazione nello stato ATTIVO dopo validazione
 * lato server dei parametri; risponde 409 se il paziente ha già un piano (Attivo o Sospeso).
 */
export async function POST(request: Request, { params }: Contesto) {
  try {
    const accesso = await verificaAccessoPaziente(params);
    if (accesso.risposta) return accesso.risposta;

    const esito = validaParametriPiano(await request.json().catch(() => null));
    if (!esito.valido) {
      return rispostaJson(
        { errore: MESSAGGIO_CAMPI_NON_VALIDI, campi: esito.errori },
        400,
      );
    }

    if (await PianoStimolazione.exists({ paziente: accesso.pazienteId })) {
      return rispostaJson({ errore: MESSAGGIO_PIANO_ESISTENTE }, 409);
    }

    const piano = await creaPiano(
      accesso.pazienteId,
      esito.valori.livelloDifficolta,
      esito.valori.numeroEsercizi,
    );
    return rispostaJson({ piano }, 201);
  } catch (errore: unknown) {
    if (isChiaveDuplicata(errore)) {
      return rispostaJson({ errore: MESSAGGIO_PIANO_ESISTENTE }, 409);
    }
    return risposta503();
  }
}

/**
 * RevisionePianoStimolazioneControl (RF_MD_4, UC_MD_1, SD_UC_MD_1):
 * il medico associato aggiorna livello di difficoltà, numero di esercizi e data di ultima
 * revisione di un piano ATTIVO; risponde 409 se il piano è SOSPESO e 404 se assente.
 */
export async function PUT(request: Request, { params }: Contesto) {
  try {
    const accesso = await verificaAccessoPaziente(params);
    if (accesso.risposta) return accesso.risposta;

    const esito = validaParametriPiano(await request.json().catch(() => null));
    if (!esito.valido) {
      return rispostaJson(
        { errore: MESSAGGIO_CAMPI_NON_VALIDI, campi: esito.errori },
        400,
      );
    }

    const piano = await revisiona(
      accesso.pazienteId,
      esito.valori.livelloDifficolta,
      esito.valori.numeroEsercizi,
    );
    if (!piano) {
      const pianoEsistente = await getPiano(accesso.pazienteId);
      if (!pianoEsistente) {
        return rispostaJson(
          { errore: MESSAGGIO_PIANO_ASSENTE, pianoAssente: true },
          404,
        );
      }
      return rispostaJson(
        { errore: MESSAGGIO_PIANO_SOSPESO, pianoSospeso: true },
        409,
      );
    }

    return rispostaJson({ piano }, 200);
  } catch {
    return rispostaJson(
      {
        errore: "Errore di connessione: salvataggio fallito, piano invariato.",
      },
      503,
    );
  }
}

/**
 * EliminazionePianoStimolazioneControl (RF_MD_10, statechart del piano):
 * il medico associato elimina il piano di stimolazione (da ATTIVO o SOSPESO) scollegando le
 * sessioni del paziente (`piano: null`). In caso di errore DB o di rete, `elimina()` esegue
 * il rollback e la route risponde 503 senza esporre dettagli interni.
 */
export async function DELETE(_request: Request, { params }: Contesto) {
  try {
    const accesso = await verificaAccessoPaziente(params);
    if (accesso.risposta) return accesso.risposta;

    const eliminato = await elimina(accesso.pazienteId);
    if (!eliminato) {
      return rispostaJson(
        { errore: MESSAGGIO_PIANO_ASSENTE, pianoAssente: true },
        404,
      );
    }

    return rispostaJson({ id: accesso.pazienteId }, 200);
  } catch {
    return rispostaJson(
      {
        errore:
          "Impossibile completare l'eliminazione del piano di stimolazione. Le modifiche sono state annullate: riprova più tardi.",
      },
      503,
    );
  }
}
