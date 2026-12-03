import { SIMBOLI, VOCI_SIMBOLI, type VoceSimbolo } from "../../banche/simboli";
import { PARAMETRI_LIVELLO } from "../../configurazione";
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

// CONTA_SIMBOLI (#89): in una sequenza di simboli il paziente conta quante volte compare quello
// indicato. Da L4 nella sequenza c'è anche la sua forma simile (★ e ☆), che non va contata.

const LIVELLO_CON_SIMILE = 4;
const MIN_OCCORRENZE = 2;
const MAX_OCCORRENZE = 7;
const MAX_SIMILI = 3;
const RICONOSCI_QUESITO = /^Quante volte compare (\S+)\?$/u;

/** La sequenza più corta (L1) vale 1; ogni 2,5 simboli in più aggiunge un punto. */
const LUNGHEZZA_BASE = 8;
const SIMBOLI_PER_PUNTO = 2.5;
const PESO_SIMILE = 0.5;

function quesito(simbolo: string): string {
  return `Quante volte compare ${simbolo}?`;
}

/** Simboli che possono riempire la sequenza: né quello da contare né la sua forma simile. */
function riempitivi(voce: VoceSimbolo): string[] {
  return SIMBOLI.filter(
    (simbolo) => simbolo !== voce.simbolo && simbolo !== voce.simile,
  );
}

/** Conteggio esatto e valori vicini (±1, ±2, poi ±3 se servono), tutti diversi e almeno 1. */
function opzioniConteggio(
  casuale: Casuale,
  conteggio: number,
  quante: number,
): string[] {
  const vicini = [-1, 1, -2, 2].map((d) => conteggio + d).filter((n) => n >= 1);
  const lontani = [-3, 3].map((d) => conteggio + d).filter((n) => n >= 1);
  const servono = quante - 1;
  const distrattori =
    vicini.length >= servono
      ? casuale.campiona(vicini, servono)
      : [...vicini, ...casuale.campiona(lontani, servono - vicini.length)];
  return casuale.mescola([conteggio, ...distrattori]).map(String);
}

/** Secondo aiuto: quanti simboli ci sono in una metà, scelta in modo da non svelare il totale. */
function aiutoMeta(
  sequenza: readonly string[],
  simbolo: string,
  totale: number,
): string {
  const meta = Math.floor(sequenza.length / 2);
  const primaMeta = sequenza.slice(0, meta).filter((s) => s === simbolo).length;
  if (primaMeta !== totale)
    return `Nella prima metà ci sono ${primaMeta} ${simbolo}.`;
  return `Nella seconda metà ci sono ${totale - primaMeta} ${simbolo}.`;
}

function costruisci(
  casuale: Casuale,
  livello: Livello,
  simbolo: string,
  sequenza: readonly string[],
  opzioni: readonly string[],
): EsercizioGenerato {
  const conteggio = sequenza.filter((s) => s === simbolo).length;
  return esercizioAttenzione(casuale, {
    tipo: "CONTA_SIMBOLI",
    livello,
    quesito: quesito(simbolo),
    stimolo: sequenza.join(" "),
    risposta: String(conteggio),
    opzioni,
    aiuti: [
      "Conta un simbolo alla volta, da sinistra.",
      aiutoMeta(sequenza, simbolo, conteggio),
    ],
  });
}

function genera(casuale: Casuale, livello: Livello): EsercizioGenerato {
  const lunghezza = PARAMETRI_LIVELLO[livello].simboliDaContare;
  const conSimile = livello >= LIVELLO_CON_SIMILE;
  const voci = VOCI_SIMBOLI.filter(
    (voce) => !conSimile || voce.simile !== undefined,
  );
  let ultimo: EsercizioGenerato | undefined;
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    const voce = casuale.scegli(voci);
    const occorrenze = casuale.intero(MIN_OCCORRENZE, MAX_OCCORRENZE);
    const simili = conSimile && voce.simile ? casuale.intero(1, MAX_SIMILI) : 0;
    const altri = riempitivi(voce);
    const sequenza = casuale.mescola([
      ...Array.from({ length: occorrenze }, () => voce.simbolo),
      ...Array.from({ length: simili }, () => voce.simile ?? voce.simbolo),
      ...Array.from({ length: lunghezza - occorrenze - simili }, () =>
        casuale.scegli(altri),
      ),
    ]);
    ultimo = costruisci(
      casuale,
      livello,
      voce.simbolo,
      sequenza,
      opzioniConteggio(casuale, occorrenze, opzioniDelLivello(livello)),
    );
    if (esercizioAccettabile(ultimo, risolvi)) return ultimo;
  }
  return ultimoCandidato(ultimo, "CONTA_SIMBOLI", livello);
}

/** Simbolo letto dal quesito; errore se il quesito non è quello della famiglia. */
function simboloDelQuesito(esercizio: EsercizioGenerato): string {
  const trovato = RICONOSCI_QUESITO.exec(esercizio.quesito.trim());
  if (!trovato || !SIMBOLI.includes(trovato[1]))
    throw new Error("CONTA_SIMBOLI: quesito non riconosciuto");
  return trovato[1];
}

/** Le opzioni uguali al numero di occorrenze esatte del simbolo: la forma simile non conta. */
function risolvi(esercizio: EsercizioGenerato): string[] {
  const simbolo = simboloDelQuesito(esercizio);
  const sequenza = (esercizio.stimolo ?? "").trim().split(/\s+/u);
  if (sequenza.some((s) => !SIMBOLI.includes(s)))
    throw new Error("CONTA_SIMBOLI: simbolo non ammesso nello stimolo");
  const conteggio = sequenza.filter((s) => s === simbolo).length;
  return esercizio.opzioniRisposta.filter(
    (opzione) => /^\d+$/u.test(opzione.trim()) && Number(opzione) === conteggio,
  );
}

/** 1 + (lunghezza − 8) / 2,5 + 0,5 · [la forma simile del simbolo è nella sequenza]. */
function stimaDifficolta(esercizio: EsercizioGenerato): number {
  const sequenza = (esercizio.stimolo ?? "").trim().split(/\s+/u);
  const simbolo = RICONOSCI_QUESITO.exec(esercizio.quesito.trim())?.[1];
  const simile = VOCI_SIMBOLI.find((voce) => voce.simbolo === simbolo)?.simile;
  const conSimile = simile !== undefined && sequenza.includes(simile);
  return limitaDifficolta(
    1 +
      (sequenza.length - LUNGHEZZA_BASE) / SIMBOLI_PER_PUNTO +
      PESO_SIMILE * Number(conSimile),
  );
}

/** Sostituisce un simbolo di riempimento con un altro, oppure scambia due simboli diversi. */
function muta(
  esercizio: EsercizioGenerato,
  casuale: Casuale,
): EsercizioGenerato {
  const livello = esercizio.livelloDifficolta;
  const voce = VOCI_SIMBOLI.find(
    (v) => v.simbolo === RICONOSCI_QUESITO.exec(esercizio.quesito.trim())?.[1],
  );
  if (voce) {
    const sequenza = (esercizio.stimolo ?? "").trim().split(/\s+/u);
    const altri = riempitivi(voce);
    for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
      const nuova = [...sequenza];
      if (casuale.numero() < 0.5) {
        const posizioni = nuova.flatMap((s, i) =>
          altri.includes(s) ? [i] : [],
        );
        if (posizioni.length === 0) continue;
        const posizione = casuale.scegli(posizioni);
        nuova[posizione] = casuale.scegli(
          altri.filter((s) => s !== nuova[posizione]),
        );
      } else {
        const [i, j] = casuale.campiona(
          nuova.map((_, indice) => indice),
          2,
        );
        if (nuova[i] === nuova[j]) continue;
        [nuova[i], nuova[j]] = [nuova[j], nuova[i]];
      }
      const mutato = costruisci(
        casuale,
        livello,
        voce.simbolo,
        nuova,
        esercizio.opzioniRisposta,
      );
      if (
        mutato.chiave !== esercizio.chiave &&
        esercizioAccettabile(mutato, risolvi)
      )
        return mutato;
    }
  }
  // Nessuna variante valida a portata: un esercizio nuovo dello stesso tipo e livello.
  return genera(casuale, livello);
}

export const CONTA_SIMBOLI = famigliaAttenzione("CONTA_SIMBOLI", {
  genera,
  risolvi,
  stimaDifficolta,
  muta,
});
