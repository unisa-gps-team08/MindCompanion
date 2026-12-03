import { connectDB } from "@/db/connect";
import { ErroreGenerazione, generaEserciziCalibrati } from "@/db/generatore";
import { getPiano } from "@/db/models/PianoStimolazione";
import {
  avvia,
  getChiaviRecenti,
  getPrestazioniRecenti,
  riprendi,
} from "@/db/models/SessioneStimolazione";
import { trovaIndicePrimoEsercizioNonConcluso } from "@/db/sessioneStimolazione/cicloVita";
import { richiediRuolo } from "@/lib/autorizzazione";
import {
  isLivelloDifficolta,
  type RiepilogoSessioneAperta,
  type RispostaStatoSessioneCorrente,
  type StatoPianoPaziente,
} from "@/lib/sessioneStimolazione";
import {
  classificaSessioniDiOggi,
  contaEserciziConclusi,
  costruisciRispostaAvvio,
  leggiSessioniDiOggi,
  risposta503,
  rispostaJson,
} from "./supporto";

const NUMERO_SESSIONI_STORICO_CALIBRAZIONE = 7;

function mappaSessioneAperta(
  aperta: NonNullable<ReturnType<typeof classificaSessioniDiOggi>["aperta"]>,
): RiepilogoSessioneAperta {
  const totale = aperta.esercizi.length;
  const indiceProssimo = trovaIndicePrimoEsercizioNonConcluso(aperta.esercizi);
  const sequenzaCompletata = indiceProssimo === -1;

  return {
    id: aperta.id,
    stato: aperta.stato === "SOSPESA" ? "SOSPESA" : "IN_SVOLGIMENTO",
    indice: sequenzaCompletata ? totale : indiceProssimo,
    totale,
    completati: contaEserciziConclusi(aperta),
    sequenzaCompletata,
  };
}

/**
 * GET /api/patient/sessions/current (SD_UC_PZ_1 passi 2, E1.2):
 * restituisce stato del piano (ATTIVO | SOSPESO | ASSENTE), eventuale sessione di oggi
 * aperta (IN_SVOLGIMENTO | SOSPESA) e se la sessione di oggi è già COMPLETATA.
 */
export async function GETSessioneCorrente(): Promise<Response> {
  try {
    const { utente, risposta } = await richiediRuolo("PAZIENTE");
    if (risposta) return risposta;

    const pazienteId = utente._id.toString();
    await connectDB();

    const [piano, sessioniOggi] = await Promise.all([
      getPiano(pazienteId),
      leggiSessioniDiOggi(pazienteId),
    ]);

    const statoPiano: StatoPianoPaziente = piano ? piano.stato : "ASSENTE";
    const { completata, aperta } = classificaSessioniDiOggi(sessioniOggi);

    const payload: RispostaStatoSessioneCorrente = {
      paziente: { nome: utente.nome, cognome: utente.cognome },
      statoPiano,
      piano:
        piano && isLivelloDifficolta(piano.livelloDifficolta)
          ? {
              livelloDifficolta: piano.livelloDifficolta,
              numeroEsercizi: piano.numeroEsercizi,
            }
          : null,
      sessioneCompletataOggi: completata !== null,
      sessioneAperta:
        completata === null && aperta !== null
          ? mappaSessioneAperta(aperta)
          : null,
    };

    return rispostaJson(payload, 200);
  } catch {
    return risposta503();
  }
}

/**
 * POST /api/patient/sessions (SD_UC_PZ_1 passi 3-4, E1.2):
 * verifica piano attivo, riprende l'eventuale sessione aperta oggi o genera una nuova
 * sessione calibrata sulle ultime 7 sessioni.
 */
export async function POSTAvviaSessione(): Promise<Response> {
  try {
    const { utente, risposta } = await richiediRuolo("PAZIENTE");
    if (risposta) return risposta;

    const pazienteId = utente._id.toString();
    await connectDB();

    const piano = await getPiano(pazienteId);
    if (!piano) {
      return rispostaJson(
        {
          errore: "Non hai ancora un piano di stimolazione assegnato.",
          statoPiano: "ASSENTE",
        },
        404,
      );
    }

    if (piano.stato === "SOSPESO") {
      return rispostaJson(
        {
          errore: "Il tuo piano di stimolazione è al momento sospeso.",
          statoPiano: "SOSPESO",
        },
        409,
      );
    }

    const sessioniOggi = await leggiSessioniDiOggi(pazienteId);
    const { completata, aperta } = classificaSessioniDiOggi(sessioniOggi);

    if (completata) {
      return rispostaJson(
        {
          errore: "Hai già completato la sessione di oggi.",
          sessioneCompletataOggi: true,
        },
        409,
      );
    }

    if (aperta) {
      const sessioneRipresa =
        aperta.stato === "SOSPESA"
          ? (await riprendi(aperta.id)).sessione
          : aperta;
      return rispostaJson(costruisciRispostaAvvio(sessioneRipresa, true), 200);
    }

    if (!isLivelloDifficolta(piano.livelloDifficolta)) {
      return risposta503(
        "Non è stato possibile preparare gli esercizi in questo momento. Riprova tra poco.",
      );
    }

    const [escludi, prestazioni] = await Promise.all([
      getChiaviRecenti(pazienteId, NUMERO_SESSIONI_STORICO_CALIBRAZIONE),
      getPrestazioniRecenti(pazienteId, NUMERO_SESSIONI_STORICO_CALIBRAZIONE),
    ]);

    const esercizi = generaEserciziCalibrati(
      piano.livelloDifficolta,
      piano.numeroEsercizi,
      { escludi, prestazioni },
    );

    const sessione = await avvia({
      pazienteId,
      pianoId: piano.id,
      livelloDifficolta: piano.livelloDifficolta,
      esercizi,
    });

    return rispostaJson(costruisciRispostaAvvio(sessione, false), 201);
  } catch (errore: unknown) {
    if (errore instanceof ErroreGenerazione) {
      return risposta503(
        "Non è stato possibile preparare gli esercizi in questo momento. Riprova tra poco.",
      );
    }
    return risposta503();
  }
}
