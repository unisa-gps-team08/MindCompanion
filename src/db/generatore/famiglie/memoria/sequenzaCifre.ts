import { normalizza } from "../../normalizza";
import {
  type Casuale,
  type EsercizioGenerato,
  type Livello,
  LIVELLI,
} from "../../tipi";
import {
  TENTATIVI_FAMIGLIA,
  esercizioAccettabile,
  limitaDifficolta,
  ultimoCandidato,
} from "../linguaggio/comune";
import {
  elementiDelLivello,
  elementiDi,
  esercizioMemoria,
  famigliaMemoria,
  opzioniDelLivello,
} from "./comune";

// SEQUENZA_CIFRE (#90): il paziente vede alcune cifre, tutte diverse, e riconosce la sequenza
// esatta tra varianti con due cifre scambiate o una cifra cambiata.

const QUESITO = "Quale sequenza hai visto?";
const CIFRE = "0123456789".split("");
const PESO_SCAMBIO = 0.5;

function unisci(cifre: readonly string[]): string {
  return cifre.join(" ");
}

/** Due posizioni scambiate: le più insidiose sono vicine, quindi si sceglie una coppia adiacente. */
function scambio(casuale: Casuale, cifre: readonly string[]): string[] {
  const i = casuale.intero(0, cifre.length - 2);
  const variante = [...cifre];
  [variante[i], variante[i + 1]] = [variante[i + 1], variante[i]];
  return variante;
}

/** Una cifra cambiata in una che nella sequenza non c'è, così la variante non sembra uno scambio. */
function cambio(casuale: Casuale, cifre: readonly string[]): string[] {
  const posizione = casuale.intero(0, cifre.length - 1);
  const nuova = casuale.scegli(CIFRE.filter((cifra) => !cifre.includes(cifra)));
  return cifre.map((cifra, i) => (i === posizione ? nuova : cifra));
}

/** Varianti tutte diverse tra loro e dalla sequenza; metà circa sono scambi. */
function varianti(
  casuale: Casuale,
  cifre: readonly string[],
  quante: number,
): string[] | undefined {
  const scelte = new Set<string>();
  for (
    let tentativo = 0;
    scelte.size < quante && tentativo < TENTATIVI_FAMIGLIA;
    tentativo++
  ) {
    const variante = unisci(
      casuale.numero() < 0.5 ? scambio(casuale, cifre) : cambio(casuale, cifre),
    );
    if (variante !== unisci(cifre)) scelte.add(variante);
  }
  return scelte.size === quante ? [...scelte] : undefined;
}

/**
 * Secondo aiuto: le prime due cifre, o le ultime due se tutte le opzioni iniziano allo stesso
 * modo. `undefined` se nessuno dei due indizi scarta almeno un'opzione.
 */
function aiutoInizioFine(
  cifre: readonly string[],
  opzioni: readonly string[],
): string | undefined {
  const inizio = unisci(cifre.slice(0, 2));
  const fine = unisci(cifre.slice(-2));
  if (opzioni.some((opzione) => !opzione.startsWith(inizio)))
    return `La sequenza iniziava con ${inizio}.`;
  if (opzioni.some((opzione) => !opzione.endsWith(fine)))
    return `La sequenza finiva con ${fine}.`;
  return undefined;
}

function costruisci(
  casuale: Casuale,
  livello: Livello,
  cifre: readonly string[],
): EsercizioGenerato | undefined {
  const sbagliate = varianti(casuale, cifre, opzioniDelLivello(livello) - 1);
  if (!sbagliate) return undefined;
  const risposta = unisci(cifre);
  const opzioni = casuale.mescola([risposta, ...sbagliate]);
  const secondoAiuto = aiutoInizioFine(cifre, opzioni);
  if (!secondoAiuto) return undefined;
  return esercizioMemoria(casuale, {
    tipo: "SEQUENZA_CIFRE",
    livello,
    quesito: QUESITO,
    elementi: cifre,
    risposta,
    opzioni,
    aiuti: ["Ripeti i numeri a voce, a gruppi di due.", secondoAiuto],
  });
}

function genera(casuale: Casuale, livello: Livello): EsercizioGenerato {
  let ultimo: EsercizioGenerato | undefined;
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    ultimo =
      costruisci(
        casuale,
        livello,
        casuale.campiona(CIFRE, elementiDelLivello(livello)),
      ) ?? ultimo;
    if (ultimo && esercizioAccettabile(ultimo, risolvi)) return ultimo;
  }
  return ultimoCandidato(ultimo, "SEQUENZA_CIFRE", livello);
}

/** Le opzioni uguali alle cifre memorizzate unite da spazi. */
function risolvi(esercizio: EsercizioGenerato): string[] {
  const sequenza = unisci(elementiDi(esercizio));
  if (!/^\d( \d)*$/u.test(sequenza))
    throw new Error("SEQUENZA_CIFRE: elementi non numerici");
  return esercizio.opzioniRisposta.filter(
    (opzione) => normalizza(opzione) === sequenza,
  );
}

/** Vero se l'opzione differisce dalla sequenza solo per due cifre scambiate tra loro. */
function eScambio(
  cifre: readonly string[],
  opzione: readonly string[],
): boolean {
  if (cifre.length !== opzione.length) return false;
  const diverse = cifre.flatMap((cifra, i) =>
    cifra === opzione[i] ? [] : [i],
  );
  return (
    diverse.length === 2 &&
    cifre[diverse[0]] === opzione[diverse[1]] &&
    cifre[diverse[1]] === opzione[diverse[0]]
  );
}

/** 1 + (cifre − 3) + 0,5 · [almeno un distrattore con due cifre scambiate]. */
function stimaDifficolta(esercizio: EsercizioGenerato): number {
  const cifre = elementiDi(esercizio);
  const conScambio = esercizio.opzioniRisposta.some((opzione) =>
    eScambio(cifre, normalizza(opzione).split(" ")),
  );
  return limitaDifficolta(
    1 + (cifre.length - 3) + PESO_SCAMBIO * Number(conScambio),
  );
}

/** Cambia una cifra della sequenza e ricostruisce le varianti. */
function muta(
  esercizio: EsercizioGenerato,
  casuale: Casuale,
): EsercizioGenerato {
  const livello = esercizio.livelloDifficolta;
  const cifre = elementiDi(esercizio);
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    const mutato = costruisci(casuale, livello, cambio(casuale, cifre));
    if (
      mutato &&
      mutato.chiave !== esercizio.chiave &&
      esercizioAccettabile(mutato, risolvi)
    )
      return mutato;
  }
  // Nessuna variante valida a portata: un esercizio nuovo dello stesso tipo e livello.
  return genera(casuale, livello);
}

export const SEQUENZA_CIFRE = famigliaMemoria("SEQUENZA_CIFRE", LIVELLI, {
  genera,
  risolvi,
  stimaDifficolta,
  muta,
});
