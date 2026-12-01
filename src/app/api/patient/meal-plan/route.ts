import { connectDB } from "@/db/connect";
import { leggiPianoAlimentare } from "@/db/models/PianoAlimentare";
import { richiediRuolo } from "@/lib/autorizzazione";

// I dati sanitari del piano alimentare non vanno in cache (RNF_FUN_4).
const INTESTAZIONI_NO_CACHE = { "Cache-Control": "no-store" };
const MESSAGGIO_PIANO_ASSENTE = "Non hai ancora un piano alimentare assegnato.";

// VisualizzaPianoAlimentareControl (RF_PZ_3, SC_PZ_2): il paziente autenticato consulta
// esclusivamente il proprio piano alimentare decifrato; 404 con pianoAssente se non esiste.
export async function GET() {
  try {
    const { utente, risposta } = await richiediRuolo("PAZIENTE");
    if (risposta) return risposta;

    await connectDB();
    const piano = await leggiPianoAlimentare(utente._id.toString());
    if (!piano) {
      return Response.json(
        { errore: MESSAGGIO_PIANO_ASSENTE, pianoAssente: true },
        { status: 404, headers: INTESTAZIONI_NO_CACHE },
      );
    }

    return Response.json({ piano }, { headers: INTESTAZIONI_NO_CACHE });
  } catch {
    return Response.json(
      { errore: "Servizio non disponibile, riprova più tardi." },
      { status: 503, headers: INTESTAZIONI_NO_CACHE },
    );
  }
}
