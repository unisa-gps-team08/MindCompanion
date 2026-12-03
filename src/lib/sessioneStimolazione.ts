// Tipi, costanti, validazione ed helper client della sessione di stimolazione.
// Questo modulo non importa nulla da @/db/ per rispettare l'architettura stratificata chiusa.

export const AREE_COGNITIVE = ["MEMORIA", "ATTENZIONE", "LINGUAGGIO"] as const;
export type AreaCognitiva = (typeof AREE_COGNITIVE)[number];

export const LIVELLI_DIFFICOLTA = [1, 2, 3, 4, 5] as const;
export type LivelloDifficolta = (typeof LIVELLI_DIFFICOLTA)[number];

export type LivelloAiutoSessione = 0 | 1 | 2;
export type TentativoRisposta = 1 | 2 | 3;

export type StatoPianoPaziente = "ATTIVO" | "SOSPESO" | "ASSENTE";
export type StatoSessioneAperta = "IN_SVOLGIMENTO" | "SOSPESA";
export type EsitoValutazioneRisposta = "CORRETTA" | "AIUTO" | "AIUTI_ESAURITI";

export type MemorizzazioneEsercizio = {
  elementi: readonly string[];
  secondi: number;
};

/** Unica proiezione di esercizio esposta dal server: mai rispostaCorretta, chiave o aiuti bloccati. */
export type EsercizioSanitizzato = {
  id: string;
  area: AreaCognitiva;
  tipo: string;
  livelloDifficolta: LivelloDifficolta;
  quesito: string;
  stimolo?: string;
  memorizzazione?: MemorizzazioneEsercizio;
  opzioniRisposta: readonly string[];
  aiuti: readonly string[];
  livelloAiuto: LivelloAiutoSessione;
};

export type RiepilogoPianoPaziente = {
  livelloDifficolta: LivelloDifficolta;
  numeroEsercizi: number;
};

export type RiepilogoSessioneAperta = {
  id: string;
  stato: StatoSessioneAperta;
  indice: number;
  totale: number;
  completati: number;
  sequenzaCompletata: boolean;
};

export type RispostaStatoSessioneCorrente = {
  paziente: { nome: string; cognome: string };
  statoPiano: StatoPianoPaziente;
  piano: RiepilogoPianoPaziente | null;
  sessioneCompletataOggi: boolean;
  sessioneAperta: RiepilogoSessioneAperta | null;
};

export type RispostaAvvioSessione = {
  sessioneId: string;
  ripresa: boolean;
  stato: "IN_SVOLGIMENTO";
  livelloDifficolta: LivelloDifficolta;
  totale: number;
  indice: number;
  sequenzaCompletata: boolean;
  esercizio: EsercizioSanitizzato | null;
};

export type RispostaInvioRisposta = {
  sessioneId: string;
  esercizioId: string;
  esito: EsitoValutazioneRisposta;
  corretta: boolean;
  esercizioConcluso: boolean;
  livelloAiuto: LivelloAiutoSessione;
  aiuto: string | null;
  feedback: string | null;
  sequenzaCompletata: boolean;
  prossimoEsercizio: EsercizioSanitizzato | null;
  indice: number;
  totale: number;
};

export type RispostaInterruzioneSessione = {
  sessioneId: string;
  stato: "INTERROTTA";
  eserciziConclusi: number;
};

export type RispostaCompletamentoSessione = {
  sessioneId: string;
  stato: "COMPLETATA";
  punteggio: number;
  totale: number;
  messaggio: string;
};

export type DatiRispostaEsercizio = {
  esercizioId: string;
  rispostaData: string;
  tentativo: TentativoRisposta;
};

export type EsitoValidazioneRispostaEsercizio =
  | { valido: true; valori: DatiRispostaEsercizio }
  | { valido: false; errore: string };

export const CHIAVE_HANDOFF_SESSIONE = "mc_sessione_stimolazione_attiva";
const MAX_LUNGHEZZA_RISPOSTA = 200;

export const ETICHETTE_AREA_COGNITIVA: Readonly<Record<AreaCognitiva, string>> =
  {
    MEMORIA: "Memoria",
    ATTENZIONE: "Attenzione",
    LINGUAGGIO: "Linguaggio",
  };

export const NOMI_LIVELLO: Readonly<Record<LivelloDifficolta, string>> = {
  1: "Iniziale",
  2: "Base",
  3: "Intermedio",
  4: "Avanzato",
  5: "Esperto",
};

/** Formatta il livello come nei mockup UI_PZ_1 (es. "2 (Base)"). */
export function formattaLivello(livello: LivelloDifficolta): string {
  return `${livello} (${NOMI_LIVELLO[livello]})`;
}

export function isLivelloDifficolta(
  valore: number,
): valore is LivelloDifficolta {
  return (
    valore === 1 ||
    valore === 2 ||
    valore === 3 ||
    valore === 4 ||
    valore === 5
  );
}

function isOggetto(valore: unknown): valore is Record<string, unknown> {
  return typeof valore === "object" && valore !== null && !Array.isArray(valore);
}

/** Estrae un eventuale messaggio `errore` da una risposta JSON in modo type-safe. */
export function estraiMessaggioErrore(
  dati: unknown,
  predefinito: string,
): string {
  if (
    isOggetto(dati) &&
    typeof dati.errore === "string" &&
    dati.errore.trim().length > 0
  ) {
    return dati.errore;
  }
  return predefinito;
}

/** Valida il payload di conferma risposta inviato dal client a POST .../answers. */
export function validaRispostaEsercizioInput(
  dati: unknown,
): EsitoValidazioneRispostaEsercizio {
  if (!isOggetto(dati)) {
    return { valido: false, errore: "Dati della risposta non validi." };
  }

  const esercizioId =
    typeof dati.esercizioId === "string" ? dati.esercizioId.trim() : "";
  if (esercizioId.length === 0) {
    return { valido: false, errore: "Identificativo esercizio mancante." };
  }

  const rispostaData =
    typeof dati.rispostaData === "string" ? dati.rispostaData.trim() : "";
  if (
    rispostaData.length === 0 ||
    rispostaData.length > MAX_LUNGHEZZA_RISPOSTA
  ) {
    return { valido: false, errore: "Seleziona una risposta valida." };
  }

  const tentativo = dati.tentativo;
  if (tentativo !== 1 && tentativo !== 2 && tentativo !== 3) {
    return {
      valido: false,
      errore: "Numero di tentativo non valido: deve essere 1, 2 o 3.",
    };
  }

  return {
    valido: true,
    valori: { esercizioId, rispostaData, tentativo },
  };
}

export function salvaHandoffSessione(dati: RispostaAvvioSessione): void {
  try {
    window.sessionStorage.setItem(CHIAVE_HANDOFF_SESSIONE, JSON.stringify(dati));
  } catch {
    // Se sessionStorage non è disponibile, /paziente/esercizi richiederà la ripresa al server.
  }
}

export function leggiHandoffSessione(): RispostaAvvioSessione | null {
  try {
    const raw = window.sessionStorage.getItem(CHIAVE_HANDOFF_SESSIONE);
    if (!raw) return null;
    window.sessionStorage.removeItem(CHIAVE_HANDOFF_SESSIONE);
    const parsed = JSON.parse(raw) as Partial<RispostaAvvioSessione> | null;
    if (
      !parsed ||
      typeof parsed.sessioneId !== "string" ||
      typeof parsed.totale !== "number"
    ) {
      return null;
    }
    return parsed as RispostaAvvioSessione;
  } catch {
    return null;
  }
}

export type EsitoChiamataApi<T> =
  | { stato: "ok"; dati: T }
  | { stato: "non_autenticato" }
  | { stato: "errore"; status: number; bloccante: boolean; messaggio: string; dati: unknown }
  | { stato: "rete" };

/** Esegue una richiesta POST JSON verso gli endpoint della sessione del paziente. */
export async function chiamaApiSessione<T>(
  url: string,
  opzioni?: { body?: object; signal?: AbortSignal; errorePredefinito?: string },
): Promise<EsitoChiamataApi<T>> {
  try {
    const risposta = await fetch(url, {
      method: "POST",
      cache: "no-store",
      signal: opzioni?.signal,
      ...(opzioni?.body
        ? {
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(opzioni.body),
          }
        : {}),
    });

    if (risposta.status === 401) {
      return { stato: "non_autenticato" };
    }

    const dati: unknown = await risposta.json().catch(() => null);
    if (risposta.ok && dati !== null) {
      return { stato: "ok", dati: dati as T };
    }

    return {
      stato: "errore",
      status: risposta.status,
      bloccante: risposta.status === 404 || risposta.status === 409,
      messaggio: estraiMessaggioErrore(
        dati,
        opzioni?.errorePredefinito ?? "Servizio non disponibile, riprova tra poco.",
      ),
      dati,
    };
  } catch (errore: unknown) {
    if (errore instanceof DOMException && errore.name === "AbortError") {
      throw errore;
    }
    return { stato: "rete" };
  }
}
