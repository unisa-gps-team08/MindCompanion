import { APERTURE_AIUTO } from "../../banche/incoraggiamenti";
import type { Casuale, Livello } from "../../tipi";
import type { Familiarita } from "../../banche/parole";
import { PARAMETRI_LIVELLO } from "../../configurazione";
import { normalizza } from "../../normalizza";
import type { EsercizioGenerato } from "../../tipi";

// Funzioni condivise dalle famiglie di Linguaggio (#88).

/** Tentativi interni di una famiglia prima di consegnare al nucleo un candidato da validare. */
export const TENTATIVI_FAMIGLIA = 30;

/** "mela" → "Mela": le opzioni si mostrano con l'iniziale maiuscola (mockup UI_PZ_1). */
export function maiuscolaIniziale(testo: string): string {
  return testo.charAt(0).toLocaleUpperCase("it") + testo.slice(1);
}

/** «Cane», «gatto» e «cavallo»: con `maiuscola` la prima parola apre la frase. */
export function elencoTraVirgolette(parole: readonly string[], maiuscola = false): string {
  const citate = parole.map((parola, indice) => `«${maiuscola && indice === 0 ? maiuscolaIniziale(parola) : parola}»`);
  return citate.length < 2 ? citate.join("") : `${citate.slice(0, -1).join(", ")} e ${citate[citate.length - 1]}`;
}

/** Due aperture diverse dal catalogo, una per aiuto. */
export function apertureAiuti(casuale: Casuale): [string, string] {
  const [prima, seconda] = casuale.campiona(APERTURE_AIUTO, 2);
  return [prima, seconda];
}

/** Familiarità ammessa al livello. Al livello con distrattori insidiosi si scelgono parole meno comuni. */
export function familiaritaAmmessa(livello: Livello): { minima: Familiarita; massima: Familiarita } {
  const parametri = PARAMETRI_LIVELLO[livello];
  return {
    minima: parametri.distanzaCategorie === "SORELLE_INSIDIOSE" ? 2 : 1,
    massima: parametri.familiaritaMassima,
  };
}

/** Limita la difficoltà stimata a [1, 5]. */
export function limitaDifficolta(valore: number): number {
  return Math.min(5, Math.max(1, valore));
}

function parole(testo: string): string {
  return ` ${normalizza(testo).split(/[^\p{L}\p{N}']+/u).filter((parola) => parola !== "").join(" ")} `;
}

/**
 * Vero se `risolvi` trova solo la risposta attesa e nessun aiuto la nomina. Le famiglie lo
 * controllano prima di consegnare un esercizio, così il nucleo scarta pochi geni (V3, V4).
 */
export function esercizioAccettabile(esercizio: EsercizioGenerato, risolvi: (e: EsercizioGenerato) => string[]): boolean {
  const corretta = normalizza(esercizio.rispostaCorretta);
  const risposte = risolvi(esercizio).map(normalizza);
  if (risposte.length !== 1 || risposte[0] !== corretta) return false;
  return esercizio.aiuti.every((aiuto) => !parole(aiuto).includes(parole(corretta)));
}
