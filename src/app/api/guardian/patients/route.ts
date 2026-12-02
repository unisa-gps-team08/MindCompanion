import { connectDB } from "@/db/connect";
import { cercaPazientiAssociati } from "@/db/models/Paziente";
import { richiediRuolo } from "@/lib/autorizzazione";
import { validaRicercaPazienti } from "@/lib/validazioneRicercaPazienti";

const INTESTAZIONI_NO_CACHE = { "Cache-Control": "no-store" };

/**
 * VisualizzaElencoPazientiAssociati (RF_TT_9): restituisce i pazienti associati all'utente
 * autenticato con i relativi tutori, filtrabili tramite `search`. Solo dati anagrafici.
 */
export async function GET(request: Request) {
  try {
    const { utente, risposta } = await richiediRuolo("TUTORE");
    if (risposta) return risposta;

    const { searchParams } = new URL(request.url);
    const esito = validaRicercaPazienti(searchParams);
    if (!esito.valido) {
      return Response.json(
        { errore: esito.errore },
        { status: 400, headers: INTESTAZIONI_NO_CACHE },
      );
    }

    await connectDB();
    const pazienti = await cercaPazientiAssociati(
      "tutori",
      utente._id.toString(),
      esito.search,
    );
    return Response.json({ pazienti }, { headers: INTESTAZIONI_NO_CACHE });
  } catch {
    return Response.json(
      { errore: "Servizio non disponibile, riprova più tardi." },
      { status: 503, headers: INTESTAZIONI_NO_CACHE },
    );
  }
}
