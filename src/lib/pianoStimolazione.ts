// Valori, tipi e validazione del PianoStimolazione condivisi tra View, route e model.
// Stanno qui e non nel model perché la View non può importare da @/db. Lo schema della
// collezione (src/db/setup/schema/pianiStimolazione.json) ripete gli intervalli: vanno tenuti allineati.

export const LIVELLO_MIN = 1;
export const LIVELLO_MAX = 5;
export const ESERCIZI_MIN = 5;
export const ESERCIZI_MAX = 20;

export const LIVELLI_DIFFICOLTA = [1, 2, 3, 4, 5] as const;

// Allineati a PARAMETRI_LIVELLO del Generatore Esercizi, replicati qui per non importare @/db nella View.
export const NOMI_LIVELLO_PIANO: Readonly<Record<number, string>> = {
  1: "Iniziale",
  2: "Base",
  3: "Intermedio",
  4: "Avanzato",
  5: "Esperto",
};

/** Stati dello statechart «Ciclo di vita del piano di stimolazione» (l'eliminazione è lo stato finale). */
export const STATI_PIANO_STIMOLAZIONE = ["ATTIVO", "SOSPESO"] as const;
export type StatoPianoStimolazione = (typeof STATI_PIANO_STIMOLAZIONE)[number];

export const ETICHETTE_STATO_PIANO: Readonly<
  Record<StatoPianoStimolazione, string>
> = {
  ATTIVO: "Attivo",
  SOSPESO: "Sospeso",
};

/** Formatta il livello di difficoltà con il suo nome (es. "2 (Base)"). */
export function formattaLivelloPiano(livello: number): string {
  const nome = NOMI_LIVELLO_PIANO[livello];
  return nome ? `${livello} (${nome})` : String(livello);
}

/** Formatta una data ISO del piano nel formato DD/MM/YYYY (it-IT). */
export function formattaDataPiano(dataIso: string): string {
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return dataIso;
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(data);
}

/** Parametri clinici del piano, dopo la validazione lato server. */
export type ParametriPiano = {
  livelloDifficolta: number;
  numeroEsercizi: number;
};

/**
 * Piano di stimolazione restituito dal model e dalle API. Le date sono stringhe ISO perché
 * il piano viaggia in JSON fino alla View.
 */
export type PianoStimolazioneDettaglio = {
  id: string;
  pazienteId: string;
  stato: StatoPianoStimolazione;
  livelloDifficolta: number;
  numeroEsercizi: number;
  dataCreazione: string;
  dataUltimaRevisione: string | null;
};

/** Errori per campo: le chiavi sono i nomi dei parametri. */
export type ErroriParametriPiano = Partial<
  Record<keyof ParametriPiano, string>
>;

export type EsitoValidazioneParametriPiano =
  | { valido: true; valori: ParametriPiano }
  | { valido: false; errori: ErroriParametriPiano };

function isOggetto(valore: unknown): valore is Record<string, unknown> {
  return (
    typeof valore === "object" && valore !== null && !Array.isArray(valore)
  );
}

type EsitoNumero =
  { ok: true; valore: number } | { ok: false; errore: "vuoto" | "non_intero" };

/** Accetta un numero intero o una stringa di sole cifre (valore di un campo del form). */
function leggiIntero(valore: unknown): EsitoNumero {
  if (valore === undefined || valore === null)
    return { ok: false, errore: "vuoto" };
  if (typeof valore === "string") {
    const pulito = valore.trim();
    if (pulito === "") return { ok: false, errore: "vuoto" };
    return /^\d+$/.test(pulito)
      ? { ok: true, valore: Number(pulito) }
      : { ok: false, errore: "non_intero" };
  }
  return typeof valore === "number" && Number.isInteger(valore)
    ? { ok: true, valore }
    : { ok: false, errore: "non_intero" };
}

function validaIntero(
  valore: unknown,
  minimo: number,
  massimo: number,
  nome: { vuoto: string; nonIntero: string; fuoriIntervallo: string },
): { valore: number } | { errore: string } {
  const letto = leggiIntero(valore);
  if (!letto.ok)
    return { errore: letto.errore === "vuoto" ? nome.vuoto : nome.nonIntero };
  if (letto.valore < minimo || letto.valore > massimo)
    return { errore: nome.fuoriIntervallo };
  return { valore: letto.valore };
}

/**
 * Valida i parametri del piano (RF_MD_1, RF_MD_4): livello di difficoltà intero da 1 a 5 e
 * numero di esercizi per sessione intero da 5 a 20. Ripete i controlli del form: il server non
 * si fida del client.
 */
export function validaParametriPiano(
  dati: unknown,
): EsitoValidazioneParametriPiano {
  const campi = isOggetto(dati) ? dati : {};
  const errori: ErroriParametriPiano = {};

  const livello = validaIntero(
    campi.livelloDifficolta,
    LIVELLO_MIN,
    LIVELLO_MAX,
    {
      vuoto: "Inserisci il livello di difficoltà.",
      nonIntero: "Il livello di difficoltà deve essere un numero intero.",
      fuoriIntervallo: `Il livello di difficoltà deve essere compreso tra ${LIVELLO_MIN} e ${LIVELLO_MAX}.`,
    },
  );
  const esercizi = validaIntero(
    campi.numeroEsercizi,
    ESERCIZI_MIN,
    ESERCIZI_MAX,
    {
      vuoto: "Inserisci il numero di esercizi.",
      nonIntero: "Il numero di esercizi deve essere un numero intero.",
      fuoriIntervallo: `Il numero di esercizi deve essere compreso tra ${ESERCIZI_MIN} e ${ESERCIZI_MAX}.`,
    },
  );

  if ("errore" in livello) errori.livelloDifficolta = livello.errore;
  if ("errore" in esercizi) errori.numeroEsercizi = esercizi.errore;
  if ("errore" in livello || "errore" in esercizi)
    return { valido: false, errori };

  return {
    valido: true,
    valori: {
      livelloDifficolta: livello.valore,
      numeroEsercizi: esercizi.valore,
    },
  };
}
