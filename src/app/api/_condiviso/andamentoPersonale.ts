import { connectDB } from "@/db/connect";
import {
  getSessionePaziente,
  getSessioniSvolte,
  type EsercizioSessione,
} from "@/db/models/SessioneStimolazione";
import {
  calcolaAndamento,
  type EsercizioDettaglioSessione,
  type EsitoEsercizioSessione,
  type RispostaAndamentoPersonale,
  type RispostaDettaglioSessione,
} from "@/lib/andamento";
import { richiediRuolo } from "@/lib/autorizzazione";
import { mappaSessioneAndamento } from "./andamento";

// Controller di VisualizzaAndamentoPazienteControl lato paziente (RF_PZ_2): l'id del paziente è
// sempre quello della sessione di login, mai un parametro della richiesta.
const INTESTAZIONI_NO_CACHE = { "Cache-Control": "no-store" };

function risposta(corpo: object, status: number): Response {
  return Response.json(corpo, { status, headers: INTESTAZIONI_NO_CACHE });
}

function calcolaEsito(esercizio: EsercizioSessione): EsitoEsercizioSessione {
  const confermate = esercizio.risposte.filter((r) => r.confermata);
  if (confermate.some((r) => r.corretta)) return "CORRETTA";
  return confermate.length > 0 ? "ERRATA" : "NON_SVOLTO";
}

// Proietta solo ciò che il paziente ha risposto: soluzione, chiave e aiuti restano nel Model.
function mappaEsercizioDettaglio(
  esercizio: EsercizioSessione,
): EsercizioDettaglioSessione {
  const confermate = esercizio.risposte.filter((r) => r.confermata);
  return {
    id: esercizio.id,
    quesito: esercizio.quesito,
    ...(esercizio.stimolo != null ? { stimolo: esercizio.stimolo } : {}),
    esito: calcolaEsito(esercizio),
    rispostaData: confermate.at(-1)?.rispostaData ?? null,
    tentativi: confermate.length,
  };
}

/** `GET /api/patient/progress`: indicatori e storico delle sessioni del paziente autenticato. */
export async function GETAndamentoPersonale(): Promise<Response> {
  try {
    const { utente, risposta: rifiuto } = await richiediRuolo("PAZIENTE");
    if (rifiuto) return rifiuto;

    await connectDB();
    const sessioni = await getSessioniSvolte(utente._id.toString());
    const corpo: RispostaAndamentoPersonale = {
      andamento: calcolaAndamento(sessioni),
      sessioni: sessioni.map(mappaSessioneAndamento),
    };
    return risposta(corpo, 200);
  } catch {
    return risposta(
      { errore: "Servizio non disponibile, riprova più tardi." },
      503,
    );
  }
}

/**
 * `GET /api/patient/sessions/[id]`: dettaglio con risposte decifrate. Una sessione di un altro
 * paziente risponde 404 come una inesistente, per non rivelare che esiste.
 */
export async function GETDettaglioSessione(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  try {
    const { utente, risposta: rifiuto } = await richiediRuolo("PAZIENTE");
    if (rifiuto) return rifiuto;

    const { id } = await params;
    await connectDB();
    const sessione = await getSessionePaziente(utente._id.toString(), id);
    if (!sessione) return risposta({ errore: "Sessione non trovata." }, 404);

    const corpo: RispostaDettaglioSessione = {
      sessione: mappaSessioneAndamento(sessione),
      esercizi: sessione.esercizi.map(mappaEsercizioDettaglio),
    };
    return risposta(corpo, 200);
  } catch {
    return risposta(
      { errore: "Servizio non disponibile, riprova più tardi." },
      503,
    );
  }
}
