import { APERTURE_AIUTO } from "../../banche/incoraggiamenti";
import { contrariDi } from "../../banche/indici";
import type { Familiarita } from "../../banche/parole";
import { GRUPPI_SINONIMI, type GruppoSinonimi } from "../../banche/sinonimi";
import { PARAMETRI_LIVELLO } from "../../configurazione";
import { impronta, normalizza } from "../../normalizza";
import {
  LIVELLI,
  type Casuale,
  type EsercizioGenerato,
  type FamigliaEsercizio,
  type Livello,
  type TipoEsercizio,
} from "../../tipi";

// Funzioni condivise dalle famiglie di Linguaggio (#88).

/** Tentativi interni di una famiglia prima di consegnare al nucleo un candidato da validare. */
export const TENTATIVI_FAMIGLIA = 30;

/** "mela" → "Mela": le opzioni si mostrano con l'iniziale maiuscola (mockup UI_PZ_1). */
export function maiuscolaIniziale(testo: string): string {
  return testo.charAt(0).toLocaleUpperCase("it") + testo.slice(1);
}

/** «Cane», «gatto» e «cavallo»: con `maiuscola` la prima parola apre la frase. */
export function elencoTraVirgolette(
  parole: readonly string[],
  maiuscola = false,
): string {
  const citate = parole.map(
    (parola, indice) =>
      `«${maiuscola && indice === 0 ? maiuscolaIniziale(parola) : parola}»`,
  );
  return citate.length < 2
    ? citate.join("")
    : `${citate.slice(0, -1).join(", ")} e ${citate[citate.length - 1]}`;
}

/** Due aperture diverse dal catalogo, una per aiuto. */
export function apertureAiuti(casuale: Casuale): [string, string] {
  const [prima, seconda] = casuale.campiona(APERTURE_AIUTO, 2);
  return [prima, seconda];
}

/** Familiarità ammessa al livello. Al livello con distrattori insidiosi si scelgono parole meno comuni. */
export function familiaritaAmmessa(livello: Livello): {
  minima: Familiarita;
  massima: Familiarita;
} {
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
  return ` ${normalizza(testo)
    .split(/[^\p{L}\p{N}']+/u)
    .filter((parola) => parola !== "")
    .join(" ")} `;
}

/**
 * Vero se `risolvi` trova solo la risposta attesa e nessun aiuto la nomina. Le famiglie lo
 * controllano prima di consegnare un esercizio, così il nucleo scarta pochi geni (V3, V4).
 */
export function esercizioAccettabile(
  esercizio: EsercizioGenerato,
  risolvi: (e: EsercizioGenerato) => string[],
): boolean {
  const corretta = normalizza(esercizio.rispostaCorretta);
  const risposte = risolvi(esercizio).map(normalizza);
  if (risposte.length !== 1 || risposte[0] !== corretta) return false;
  return esercizio.aiuti.every(
    (aiuto) => !parole(aiuto).includes(parole(corretta)),
  );
}

type Risolutore = (esercizio: EsercizioGenerato) => string[];

/** Parole della stessa parte del discorso che non sono né sinonimi né contrari del gruppo. */
export function paroleScollegate(
  gruppo: GruppoSinonimi,
  livello: Livello,
): string[] {
  const contrari = contrariDi(gruppo);
  return GRUPPI_SINONIMI.filter(
    (altro) =>
      altro !== gruppo &&
      !contrari.includes(altro) &&
      altro.parteDelDiscorso === gruppo.parteDelDiscorso &&
      altro.familiarita <= PARAMETRI_LIVELLO[livello].familiaritaMassima,
  ).flatMap((altro) => altro.parole);
}

/**
 * Mutazione comune: sostituisce un'opzione tra le `sostituibili` con una delle `candidate`
 * non ancora presenti. `undefined` se nessuna variante è univoca e ha una chiave nuova.
 */
export function sostituisciUnaOpzione(
  esercizio: EsercizioGenerato,
  casuale: Casuale,
  scelta: {
    opzioni: readonly string[];
    sostituibili: readonly string[];
    candidate: readonly string[];
  },
  ricostruisci: (opzioni: string[]) => EsercizioGenerato,
  risolvi: Risolutore,
): EsercizioGenerato | undefined {
  const presenti = new Set(scelta.opzioni.map(normalizza));
  const nuove = scelta.candidate.filter(
    (candidata) => !presenti.has(normalizza(candidata)),
  );
  for (
    let tentativo = 0;
    tentativo < TENTATIVI_FAMIGLIA &&
    scelta.sostituibili.length > 0 &&
    nuove.length > 0;
    tentativo++
  ) {
    const sostituita = casuale.scegli(scelta.sostituibili);
    const nuova = casuale.scegli(nuove);
    const mutato = ricostruisci(
      scelta.opzioni.map((opzione) =>
        opzione === sostituita ? nuova : opzione,
      ),
    );
    if (
      mutato.chiave !== esercizio.chiave &&
      esercizioAccettabile(mutato, risolvi)
    )
      return mutato;
  }
  return undefined;
}

/** L'ultimo candidato di `genera`, da validare nel nucleo; errore se la banca non ne ha prodotto nessuno. */
export function ultimoCandidato(
  ultimo: EsercizioGenerato | undefined,
  tipo: TipoEsercizio,
  livello: Livello,
): EsercizioGenerato {
  if (!ultimo)
    throw new Error(`${tipo}: banca insufficiente per il livello ${livello}`);
  return ultimo;
}

/** Oggetto famiglia di Linguaggio, valido per tutti i livelli. */
export function famigliaLinguaggio(
  tipo: TipoEsercizio,
  funzioni: Pick<
    FamigliaEsercizio,
    "genera" | "risolvi" | "stimaDifficolta" | "muta"
  >,
): FamigliaEsercizio {
  return { tipo, area: "LINGUAGGIO", livelliSupportati: LIVELLI, ...funzioni };
}

/**
 * Esercizio con una parola stimolo e parole come opzioni (SINONIMO, CONTRARIO): stimolo in
 * maiuscolo, opzioni e risposta con l'iniziale maiuscola, chiave dal contenuto.
 */
export function esercizioSuParola(dati: {
  tipo: TipoEsercizio;
  livello: Livello;
  quesito: string;
  stimolo: string;
  risposta: string;
  opzioni: readonly string[];
  aiuti: readonly [string, string];
}): EsercizioGenerato {
  const stimolo = dati.stimolo.toLocaleUpperCase("it");
  const opzioni = dati.opzioni.map(maiuscolaIniziale);
  return {
    area: "LINGUAGGIO",
    tipo: dati.tipo,
    livelloDifficolta: dati.livello,
    quesito: dati.quesito,
    stimolo,
    opzioniRisposta: opzioni,
    rispostaCorretta: maiuscolaIniziale(dati.risposta),
    aiuti: dati.aiuti,
    chiave: impronta(dati.tipo, stimolo, ...opzioni.map(normalizza).sort()),
  };
}
