import { Types } from "mongoose";
import { vistaPaziente } from "@/db/generatore";
import {
  SessioneStimolazione,
  sospendi,
  type EsercizioSessione,
  type SessioneStimolazioneDettaglio,
} from "@/db/models/SessioneStimolazione";
import {
  contaErroriConfermati,
  isEsercizioConcluso,
  trovaIndicePrimoEsercizioNonConcluso,
} from "@/db/sessioneStimolazione/cicloVita";
import {
  isObjectIdValido,
  mappaSessioneDettaglio,
} from "@/db/sessioneStimolazione/mapper";
import type {
  EsercizioSanitizzato,
  LivelloAiutoSessione,
  RispostaAvvioSessione,
} from "@/lib/sessioneStimolazione";

export const INTESTAZIONI_NO_CACHE = { "Cache-Control": "no-store" };

const FINESTRA_GIORNO_MS = 36 * 60 * 60 * 1000;
const FORMATO_DATA_ITALIA = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Rome",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function rispostaJson(corpo: object, status: number): Response {
  return Response.json(corpo, { status, headers: INTESTAZIONI_NO_CACHE });
}

export function risposta503(
  messaggio = "Servizio non disponibile, riprova più tardi.",
): Response {
  return rispostaJson({ errore: messaggio }, 503);
}

export function chiaveGiornoItaliano(data: Date): string {
  return FORMATO_DATA_ITALIA.format(data);
}

/** Recupera le sessioni del paziente relative alla data civile corrente (Europe/Rome). */
export async function leggiSessioniDiOggi(
  pazienteId: string,
  ora: Date = new Date(),
): Promise<SessioneStimolazioneDettaglio[]> {
  if (!isObjectIdValido(pazienteId)) return [];

  const inizio = new Date(ora.getTime() - FINESTRA_GIORNO_MS);
  const fine = new Date(ora.getTime() + FINESTRA_GIORNO_MS);
  const documenti = await SessioneStimolazione.find({
    paziente: new Types.ObjectId(pazienteId),
    data: { $gte: inizio, $lte: fine },
  }).sort({ data: -1 });

  const oggi = chiaveGiornoItaliano(ora);
  return documenti
    .filter((doc) => chiaveGiornoItaliano(doc.data) === oggi)
    .map(mappaSessioneDettaglio);
}

export type StatoSessioniOggi = {
  completata: SessioneStimolazioneDettaglio | null;
  aperta: SessioneStimolazioneDettaglio | null;
};

/** Classifica le sessioni odierne: una COMPLETATA blocca il giorno; INTERROTTA non si riprende. */
export function classificaSessioniDiOggi(
  sessioni: readonly SessioneStimolazioneDettaglio[],
): StatoSessioniOggi {
  const completata =
    sessioni.find((sessione) => sessione.stato === "COMPLETATA") ?? null;
  const aperta =
    sessioni.find(
      (sessione) =>
        sessione.stato === "IN_SVOLGIMENTO" || sessione.stato === "SOSPESA",
    ) ?? null;

  return { completata, aperta };
}

export type EsitoCaricamentoSessione =
  | { sessione: SessioneStimolazioneDettaglio; risposta?: undefined }
  | { sessione?: undefined; risposta: Response };

/** Verifica esistenza e ownership della sessione rispetto al paziente autenticato (RNF_FUN_3). */
export async function caricaSessioneDelPaziente(
  sessioneId: string,
  pazienteId: string,
): Promise<EsitoCaricamentoSessione> {
  if (!isObjectIdValido(sessioneId)) {
    return {
      risposta: rispostaJson({ errore: "Sessione di stimolazione non trovata." }, 404),
    };
  }

  const documento = await SessioneStimolazione.findById(sessioneId);
  if (!documento) {
    return {
      risposta: rispostaJson({ errore: "Sessione di stimolazione non trovata." }, 404),
    };
  }

  if (documento.paziente.toString() !== pazienteId) {
    return {
      risposta: rispostaJson(
        { errore: "Accesso negato: la sessione non appartiene al tuo profilo." },
        403,
      ),
    };
  }

  return { sessione: mappaSessioneDettaglio(documento) };
}

/**
 * Converte l'esercizio nella proiezione sicura per il paziente: usa `vistaPaziente`
 * ed espone esclusivamente gli aiuti già sbloccati dai tentativi falliti precedenti.
 */
export function sanitizzaEsercizio(
  esercizio: EsercizioSessione,
): EsercizioSanitizzato {
  const errori = contaErroriConfermati(esercizio.risposte);
  const livelloAiuto = Math.min(2, errori) as LivelloAiutoSessione;
  const vista = vistaPaziente(esercizio, livelloAiuto);

  return {
    id: esercizio.id,
    ...vista,
    livelloAiuto,
  };
}

export function contaEserciziConclusi(
  sessione: SessioneStimolazioneDettaglio,
): number {
  return sessione.esercizi.filter((esercizio) =>
    isEsercizioConcluso(esercizio.risposte),
  ).length;
}

/** Costruisce la risposta di avvio o ripresa senza mai esporre soluzioni o aiuti bloccati. */
export function costruisciRispostaAvvio(
  sessione: SessioneStimolazioneDettaglio,
  ripresa: boolean,
): RispostaAvvioSessione {
  const totale = sessione.esercizi.length;
  const indiceProssimo = trovaIndicePrimoEsercizioNonConcluso(
    sessione.esercizi,
  );

  if (indiceProssimo === -1) {
    return {
      sessioneId: sessione.id,
      ripresa,
      stato: "IN_SVOLGIMENTO",
      livelloDifficolta: sessione.livelloDifficolta,
      totale,
      indice: totale,
      sequenzaCompletata: true,
      esercizio: null,
    };
  }

  return {
    sessioneId: sessione.id,
    ripresa,
    stato: "IN_SVOLGIMENTO",
    livelloDifficolta: sessione.livelloDifficolta,
    totale,
    indice: indiceProssimo,
    sequenzaCompletata: false,
    esercizio: sanitizzaEsercizio(sessione.esercizi[indiceProssimo]),
  };
}

/** Scelta deterministica dal catalogo approvato, coerente anche in caso di retry (RNF_AFF_1). */
export function scegliFeedback(
  catalogo: readonly string[],
  indiceEsercizio: number,
): string {
  return catalogo[Math.abs(indiceEsercizio) % catalogo.length];
}

/** Prova a portare la sessione in SOSPESA su errore di persistenza senza mascherare il 503. */
export async function sospendiBestEffort(sessioneId: string): Promise<void> {
  try {
    await sospendi(sessioneId);
  } catch {
    // La sessione potrebbe essere già SOSPESA o il DB momentaneamente irraggiungibile.
  }
}
