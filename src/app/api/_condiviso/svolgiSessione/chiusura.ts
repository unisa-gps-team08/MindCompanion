import { connectDB } from "@/db/connect";
import {
  ErroreTransizioneSessione,
  completa,
  riprendi,
  salvaRisposteConfermate,
  tuttiEserciziConclusi,
} from "@/db/models/SessioneStimolazione";
import { richiediRuolo } from "@/lib/autorizzazione";
import type {
  RispostaCompletamentoSessione,
  RispostaInterruzioneSessione,
} from "@/lib/sessioneStimolazione";
import {
  caricaSessioneDelPaziente,
  contaEserciziConclusi,
  risposta503,
  rispostaJson,
  sospendiBestEffort,
} from "./supporto";

type ContestoSessione = { params: Promise<{ id: string }> };

/**
 * POST /api/patient/sessions/[id]/interrupt (SD_UC_PZ_1 passi 5.a3-5.a4):
 * preserva le risposte confermate e porta la sessione in INTERROTTA.
 */
export async function POSTInterrompiSessione(
  _request: Request,
  { params }: ContestoSessione,
): Promise<Response> {
  try {
    const { utente, risposta } = await richiediRuolo("PAZIENTE");
    if (risposta) return risposta;

    const { id } = await params;
    await connectDB();

    const caricata = await caricaSessioneDelPaziente(
      id,
      utente._id.toString(),
    );
    if (caricata.risposta) return caricata.risposta;

    let sessione = caricata.sessione;
    if (sessione.stato === "COMPLETATA" || sessione.stato === "INTERROTTA") {
      return rispostaJson(
        { errore: "La sessione è già terminata." },
        409,
      );
    }

    if (sessione.stato === "SOSPESA") {
      sessione = (await riprendi(sessione.id)).sessione;
    }

    const interrotta = await salvaRisposteConfermate(sessione.id, []);
    const payload: RispostaInterruzioneSessione = {
      sessioneId: interrotta.id,
      stato: "INTERROTTA",
      eserciziConclusi: contaEserciziConclusi(interrotta),
    };

    return rispostaJson(payload, 200);
  } catch (errore: unknown) {
    if (errore instanceof ErroreTransizioneSessione) {
      return rispostaJson({ errore: errore.message }, 409);
    }
    return risposta503();
  }
}

/**
 * POST /api/patient/sessions/[id]/complete (SD_UC_PZ_1 passi 7-8):
 * conclude la sessione (COMPLETATA), calcola e cifra il punteggio e lo restituisce.
 */
export async function POSTCompletaSessione(
  _request: Request,
  { params }: ContestoSessione,
): Promise<Response> {
  try {
    const { utente, risposta } = await richiediRuolo("PAZIENTE");
    if (risposta) return risposta;

    const { id } = await params;
    await connectDB();

    const caricata = await caricaSessioneDelPaziente(
      id,
      utente._id.toString(),
    );
    if (caricata.risposta) return caricata.risposta;

    let sessione = caricata.sessione;
    if (sessione.stato === "COMPLETATA") {
      return rispostaJson(
        {
          errore: "La sessione è già stata completata.",
          giaCompletata: true,
          punteggio: sessione.punteggio ?? 0,
          totale: sessione.esercizi.length,
        },
        409,
      );
    }

    if (sessione.stato === "INTERROTTA") {
      return rispostaJson(
        { errore: "La sessione è stata interrotta e non può essere completata." },
        409,
      );
    }

    if (!tuttiEserciziConclusi(sessione.esercizi)) {
      return rispostaJson(
        { errore: "Completa tutti gli esercizi prima di concludere la sessione." },
        409,
      );
    }

    if (sessione.stato === "SOSPESA") {
      sessione = (await riprendi(sessione.id)).sessione;
    }

    try {
      const completata = await completa(sessione.id);
      const payload: RispostaCompletamentoSessione = {
        sessioneId: completata.id,
        stato: "COMPLETATA",
        punteggio: completata.punteggio ?? 0,
        totale: completata.esercizi.length,
        messaggio: "Sessione completata correttamente",
      };
      return rispostaJson(payload, 200);
    } catch (errore: unknown) {
      if (errore instanceof ErroreTransizioneSessione) {
        return rispostaJson({ errore: errore.message }, 409);
      }
      await sospendiBestEffort(sessione.id);
      return risposta503(
        "Connessione interrotta, risposte confermate salvate.",
      );
    }
  } catch {
    return risposta503();
  }
}
