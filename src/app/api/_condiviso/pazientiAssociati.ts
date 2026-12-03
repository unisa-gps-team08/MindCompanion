import { connectDB } from "@/db/connect";
import {
  cercaPazientiAssociati,
  trovaPazienteAssociato,
  type CampoAssociazionePaziente,
} from "@/db/models/Paziente";
import type { Ruolo } from "@/db/models/Utente";
import { richiediRuolo } from "@/lib/autorizzazione";
import { validaRicercaPazienti } from "@/lib/validazioneRicercaPazienti";

// Controller condiviso dai ruoli che consultano i propri pazienti associati (RF_NT_6, RF_MD_3,
// RF_TT_9): cambiano solo il ruolo ammesso e il campo che lo lega al paziente (RF_AD_8).
type Associazione = { ruolo: Ruolo; campo: CampoAssociazionePaziente };
type ContestoRoute = { params: Promise<{ id: string }> };

const INTESTAZIONI_NO_CACHE = { "Cache-Control": "no-store" };

function risposta503() {
  return Response.json(
    { errore: "Servizio non disponibile, riprova più tardi." },
    { status: 503, headers: INTESTAZIONI_NO_CACHE },
  );
}

/**
 * Handler GET dell'elenco: pazienti associati all'utente autenticato con i relativi tutori,
 * filtrabili tramite `search`. Espone solo dati anagrafici.
 */
export function creaElencoPazientiGET({ ruolo, campo }: Associazione) {
  return async function GET(request: Request) {
    try {
      const { utente, risposta } = await richiediRuolo(ruolo);
      if (risposta) return risposta;

      const esito = validaRicercaPazienti(new URL(request.url).searchParams);
      if (!esito.valido) {
        return Response.json(
          { errore: esito.errore },
          { status: 400, headers: INTESTAZIONI_NO_CACHE },
        );
      }

      await connectDB();
      const pazienti = await cercaPazientiAssociati(
        campo,
        utente._id.toString(),
        esito.search,
      );
      return Response.json({ pazienti }, { headers: INTESTAZIONI_NO_CACHE });
    } catch {
      return risposta503();
    }
  };
}

/**
 * Handler GET della scheda paziente: dati anagrafici e tutori solo se il paziente è associato
 * all'utente autenticato; altrimenti 403, senza rivelare se il paziente esiste.
 */
export function creaSchedaPazienteGET({ ruolo, campo }: Associazione) {
  return async function GET(_request: Request, { params }: ContestoRoute) {
    try {
      const { utente, risposta } = await richiediRuolo(ruolo);
      if (risposta) return risposta;

      const { id } = await params;
      await connectDB();
      const paziente = await trovaPazienteAssociato(
        campo,
        utente._id.toString(),
        id,
      );
      if (!paziente) {
        return Response.json(
          {
            errore:
              "Accesso negato: il paziente non è associato al tuo profilo.",
          },
          { status: 403, headers: INTESTAZIONI_NO_CACHE },
        );
      }

      return Response.json({ paziente }, { headers: INTESTAZIONI_NO_CACHE });
    } catch {
      return risposta503();
    }
  };
}
