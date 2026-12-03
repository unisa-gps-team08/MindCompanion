import { PARAMETRI_LIVELLO } from "../../configurazione";
import { normalizza } from "../../normalizza";
import { type Casuale, type EsercizioGenerato, type Livello } from "../../tipi";
import {
  TENTATIVI_FAMIGLIA,
  esercizioAccettabile,
  limitaDifficolta,
  ultimoCandidato,
} from "../linguaggio/comune";
import {
  esercizioAttenzione,
  famigliaAttenzione,
  opzioniDelLivello,
} from "./comune";

// CONFRONTO_CODICI (#89): tra le opzioni il paziente trova il codice identico allo stimolo.
// Ogni distrattore ha un solo carattere cambiato; a L5 anche due caratteri vicini scambiati.
// Da L4 entrano le lettere e almeno un distrattore cambia un carattere nel suo simile (6 e 9).

const QUESITO = "Quale codice è uguale?";
const LIVELLO_CON_LETTERE = 4;
const LIVELLO_CON_SCAMBI = 5;

const CIFRE = "0123456789".split("");
/** Niente "o" (si confonde con lo 0 in molti caratteri), né "l" e "i" (con l'1). */
const LETTERE = "abcdefghjkmnpqrstuvwxyz".split("");
const COPPIE_SIMILI: readonly (readonly [string, string])[] = [
  ["6", "9"],
  ["b", "d"],
  ["p", "q"],
];

/** Peso del trabocchetto: con 0,4 la media a L4 resta entro mezzo punto dal livello. */
const PESO_SIMILE = 0.4;

function simileDi(carattere: string): string | undefined {
  const coppia = COPPIE_SIMILI.find(
    ([a, b]) => a === carattere || b === carattere,
  );
  if (!coppia) return undefined;
  return coppia[0] === carattere ? coppia[1] : coppia[0];
}

function alfabeto(livello: Livello): string[] {
  return livello >= LIVELLO_CON_LETTERE ? [...CIFRE, ...LETTERE] : CIFRE;
}

function caratteri(codice: string): string[] {
  return normalizza(codice).split(" ");
}

/** Vero se il distrattore differisce dallo stimolo in un solo carattere, cambiato nel suo simile. */
function distrattoreSimile(
  stimolo: readonly string[],
  opzione: readonly string[],
): boolean {
  if (stimolo.length !== opzione.length) return false;
  const diversi = stimolo.flatMap((c, i) => (c === opzione[i] ? [] : [i]));
  return (
    diversi.length === 1 &&
    simileDi(stimolo[diversi[0]]) === opzione[diversi[0]]
  );
}

/** Un carattere cambiato in `posizione`: nel suo simile se `simile`, altrimenti in uno qualsiasi che non lo sia. */
function cambiaCarattere(
  casuale: Casuale,
  codice: readonly string[],
  posizione: number,
  livello: Livello,
  simile: boolean,
): string[] | undefined {
  const originale = codice[posizione];
  const gemello = simileDi(originale);
  const nuovo = simile
    ? gemello
    : casuale.scegli(
        alfabeto(livello).filter((c) => c !== originale && c !== gemello),
      );
  if (nuovo === undefined) return undefined;
  return codice.map((c, i) => (i === posizione ? nuovo : c));
}

/** Due caratteri vicini e diversi scambiati di posto (solo L5). */
function scambiaVicini(
  casuale: Casuale,
  codice: readonly string[],
): string[] | undefined {
  const posizioni = codice
    .slice(0, -1)
    .flatMap((c, i) => (c === codice[i + 1] ? [] : [i]));
  if (posizioni.length === 0) return undefined;
  const i = casuale.scegli(posizioni);
  const scambiato = [...codice];
  [scambiato[i], scambiato[i + 1]] = [scambiato[i + 1], scambiato[i]];
  return scambiato;
}

/** Un distrattore: a L5 a volte uno scambio, altrimenti un carattere cambiato in una posizione a caso. */
function distrattore(
  casuale: Casuale,
  codice: readonly string[],
  livello: Livello,
): string[] | undefined {
  if (livello >= LIVELLO_CON_SCAMBI && casuale.numero() < 0.5)
    return scambiaVicini(casuale, codice);
  return cambiaCarattere(
    casuale,
    codice,
    casuale.intero(0, codice.length - 1),
    livello,
    false,
  );
}

/** Distrattori tutti diversi; da L4 il primo cambia un carattere nel suo simile. */
function distrattori(
  casuale: Casuale,
  codice: readonly string[],
  livello: Livello,
  quanti: number,
): string[][] | undefined {
  const scelti = new Map<string, string[]>();
  const conSimile = livello >= LIVELLO_CON_LETTERE;
  if (conSimile) {
    const posizioni = codice.flatMap((c, i) =>
      simileDi(c) === undefined ? [] : [i],
    );
    if (posizioni.length === 0) return undefined;
    const primo = cambiaCarattere(
      casuale,
      codice,
      casuale.scegli(posizioni),
      livello,
      true,
    );
    if (primo) scelti.set(primo.join(" "), primo);
  }
  for (
    let tentativo = 0;
    scelti.size < quanti && tentativo < TENTATIVI_FAMIGLIA;
    tentativo++
  ) {
    const nuovo = distrattore(casuale, codice, livello);
    if (nuovo && nuovo.join(" ") !== codice.join(" "))
      scelti.set(nuovo.join(" "), nuovo);
  }
  return scelti.size === quanti ? [...scelti.values()] : undefined;
}

/** Codice della lunghezza del livello; da L4 contiene almeno un carattere che ha un simile. */
function nuovoCodice(casuale: Casuale, livello: Livello): string[] {
  const lunghezza = PARAMETRI_LIVELLO[livello].caratteriCodice;
  const codice = Array.from({ length: lunghezza }, () =>
    casuale.scegli(alfabeto(livello)),
  );
  if (
    livello >= LIVELLO_CON_LETTERE &&
    !codice.some((c) => simileDi(c) !== undefined)
  ) {
    codice[casuale.intero(0, lunghezza - 1)] = casuale.scegli(
      casuale.scegli(COPPIE_SIMILI),
    );
  }
  return codice;
}

function costruisci(
  casuale: Casuale,
  livello: Livello,
  codice: readonly string[],
  sbagliati: readonly (readonly string[])[],
): EsercizioGenerato {
  const stimolo = codice.join(" ");
  const conScambi = sbagliati.some(
    (opzione) => opzione.filter((c, i) => c !== codice[i]).length > 1,
  );
  return esercizioAttenzione(casuale, {
    tipo: "CONFRONTO_CODICI",
    livello,
    quesito: QUESITO,
    stimolo,
    risposta: stimolo,
    opzioni: casuale.mescola([
      stimolo,
      ...sbagliati.map((opzione) => opzione.join(" ")),
    ]),
    aiuti: [
      "Confronta un carattere alla volta.",
      conScambi
        ? "I codici sbagliati hanno uno o due caratteri diversi."
        : "I codici sbagliati hanno un solo carattere diverso.",
    ],
  });
}

function genera(casuale: Casuale, livello: Livello): EsercizioGenerato {
  let ultimo: EsercizioGenerato | undefined;
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    const codice = nuovoCodice(casuale, livello);
    const sbagliati = distrattori(
      casuale,
      codice,
      livello,
      opzioniDelLivello(livello) - 1,
    );
    if (!sbagliati) continue;
    ultimo = costruisci(casuale, livello, codice, sbagliati);
    if (esercizioAccettabile(ultimo, risolvi)) return ultimo;
  }
  return ultimoCandidato(ultimo, "CONFRONTO_CODICI", livello);
}

/** Le opzioni identiche allo stimolo, carattere per carattere. */
function risolvi(esercizio: EsercizioGenerato): string[] {
  const stimolo = normalizza(esercizio.stimolo ?? "");
  if (stimolo === "") throw new Error("CONFRONTO_CODICI: stimolo mancante");
  return esercizio.opzioniRisposta.filter(
    (opzione) => normalizza(opzione) === stimolo,
  );
}

/** 1 + (lunghezza − 3) + 0,4 · [un distrattore cambia un carattere nel suo simile]. */
function stimaDifficolta(esercizio: EsercizioGenerato): number {
  const stimolo = caratteri(esercizio.stimolo ?? "");
  const conSimile = esercizio.opzioniRisposta.some((opzione) =>
    distrattoreSimile(stimolo, caratteri(opzione)),
  );
  return limitaDifficolta(
    1 + (stimolo.length - 3) + PESO_SIMILE * Number(conSimile),
  );
}

/** Rigenera un distrattore con l'alterazione in un altro punto; il distrattore simile resta. */
function muta(
  esercizio: EsercizioGenerato,
  casuale: Casuale,
): EsercizioGenerato {
  const livello = esercizio.livelloDifficolta;
  const codice = caratteri(esercizio.stimolo ?? "");
  const sbagliati = esercizio.opzioniRisposta
    .map(caratteri)
    .filter((opzione) => opzione.join(" ") !== codice.join(" "));
  const sostituibili = sbagliati.filter(
    (opzione) =>
      livello < LIVELLO_CON_LETTERE || !distrattoreSimile(codice, opzione),
  );
  for (
    let tentativo = 0;
    tentativo < TENTATIVI_FAMIGLIA && sostituibili.length > 0;
    tentativo++
  ) {
    const vecchio = casuale.scegli(sostituibili);
    const nuovo = distrattore(casuale, codice, livello);
    if (
      !nuovo ||
      [codice, ...sbagliati].some(
        (opzione) => opzione.join(" ") === nuovo.join(" "),
      )
    )
      continue;
    const mutato = costruisci(
      casuale,
      livello,
      codice,
      sbagliati.map((opzione) => (opzione === vecchio ? nuovo : opzione)),
    );
    if (
      mutato.chiave !== esercizio.chiave &&
      esercizioAccettabile(mutato, risolvi)
    )
      return mutato;
  }
  // Nessuna variante valida a portata: un esercizio nuovo dello stesso tipo e livello.
  return genera(casuale, livello);
}

export const CONFRONTO_CODICI = famigliaAttenzione("CONFRONTO_CODICI", {
  genera,
  risolvi,
  stimaDifficolta,
  muta,
});
