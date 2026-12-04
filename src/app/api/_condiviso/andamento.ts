import { connectDB } from "@/db/connect";
import {
  trovaPazienteAssociato,
  type CampoAssociazionePaziente,
} from "@/db/models/Paziente";
import { getPiano } from "@/db/models/PianoStimolazione";
import {
  getSessioniSvolte,
  isEsercizioConcluso,
  type SessioneStimolazioneDettaglio,
} from "@/db/models/SessioneStimolazione";
import type { Ruolo } from "@/db/models/Utente";
import {
  calcolaAndamento,
  type RispostaAndamentoPaziente,
  type SessioneAndamento,
} from "@/lib/andamento";
import { richiediRuolo } from "@/lib/autorizzazione";

// Controller condiviso di VisualizzaAndamentoPazienteControl (RF_MD_2, RF_TT_2):
// cambiano il ruolo autorizzato e il campo che lega il paziente (RF_AD_8).
type ConfigurazioneAndamento = {
  ruolo: Ruolo;
  campo: CampoAssociazionePaziente;
};
type ContestoPaziente = { params: Promise<{ id: string }> };

// I dati sanitari delle sessioni (punteggi e stato) non vanno in cache (RNF_FUN_4).
const INTESTAZIONI_NO_CACHE = { "Cache-Control": "no-store" };
// Stesso 403 per id non valido, paziente inesistente o non associato: non rivela l'esistenza.
const MESSAGGIO_NON_ASSOCIATO =
  "Accesso negato: il paziente non è associato al tuo profilo.";
const REGEX_ID = /^[a-f0-9]{24}$/i;

function risposta(corpo: object, status: number): Response {
  return Response.json(corpo, { status, headers: INTESTAZIONI_NO_CACHE });
}

const risposta403 = () => risposta({ errore: MESSAGGIO_NON_ASSOCIATO }, 403);
const risposta503 = () =>
  risposta({ errore: "Servizio non disponibile, riprova più tardi." }, 503);

// Proietta la sessione nello storico senza esporre soluzioni, aiuti o risposte degli esercizi.
export function mappaSessioneAndamento(
  sessione: SessioneStimolazioneDettaglio,
): SessioneAndamento {
  const eserciziSvolti = sessione.esercizi.filter((esercizio) =>
    isEsercizioConcluso(esercizio.risposte),
  ).length;
  return {
    id: sessione.id,
    data: sessione.data.toISOString(),
    stato: sessione.stato,
    punteggio: sessione.punteggio,
    livelloDifficolta: sessione.livelloDifficolta,
    eserciziSvolti,
    eserciziTotali: sessione.esercizi.length,
  };
}

/**
 * Handler GET di VisualizzaAndamentoPazienteControl (RF_MD_2, UC_MD_1 passi 5–6):
 * verifica ruolo e associazione con il paziente, poi legge sessioni decifrate,
 * piano di stimolazione e calcola gli indicatori di andamento.
 */
export function creaAndamentoPazienteGET({
  ruolo,
  campo,
}: ConfigurazioneAndamento) {
  return async function GET(_request: Request, { params }: ContestoPaziente) {
    try {
      const { utente, risposta: rifiuto } = await richiediRuolo(ruolo);
      if (rifiuto) return rifiuto;

      const { id } = await params;
      if (!REGEX_ID.test(id)) return risposta403();

      await connectDB();
      const paziente = await trovaPazienteAssociato(
        campo,
        utente._id.toString(),
        id,
      );
      if (!paziente) return risposta403();

      // Ordine del sequence diagram SD_UC_MD_1: prima getSessioniSvolte, poi getPiano.
      const sessioniDettaglio = await getSessioniSvolte(paziente.id);
      const piano = await getPiano(paziente.id);
      const andamento = calcolaAndamento(sessioniDettaglio);

      const corpo: RispostaAndamentoPaziente = {
        paziente: {
          id: paziente.id,
          nome: paziente.nome,
          cognome: paziente.cognome,
          codiceFiscale: paziente.codiceFiscale,
        },
        piano,
        andamento,
        sessioni: sessioniDettaglio.map(mappaSessioneAndamento),
      };

      return risposta(corpo, 200);
    } catch {
      return risposta503();
    }
  };
}
