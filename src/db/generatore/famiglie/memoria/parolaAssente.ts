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
  maiuscolaIniziale,
  ultimoCandidato,
} from "../linguaggio/comune";
import {
  ORDINALI,
  bancaDellaLista,
  categoriaComune,
  elementiDelLivello,
  elementiDi,
  esercizioMemoria,
  famigliaMemoria,
  familiaritaMedia,
  listaDiParole,
  opzioniDelLivello,
  paroleAssenti,
  regoleListaRispettate,
} from "./comune";

// PAROLA_ASSENTE (#90): le opzioni sono parole della lista più una parola nuova, che il paziente
// deve riconoscere. Da L4 la parola nuova è della stessa sottocategoria della lista.

const QUESITO = "Quale parola non era nella lista?";
/**
 * Taratura dei pesi dell'issue (0,5 e 0,25): a L4 la categoria comune c'è sempre e con quei pesi
 * la media arriva a 4,74. Con 0,25 e 0,2 resta entro mezzo punto da ogni livello.
 */
const PESO_STESSA_CATEGORIA = 0.25;
const PESO_FAMILIARITA = 0.2;

/**
 * Secondo aiuto: la posizione di una parola presente tra le opzioni, così il paziente la scarta.
 * La frase "erano tutte {categoria}" proposta dall'issue non vale a L1–L3, dove la lista mescola
 * aree diverse, e da L4 non restringe, perché anche la parola nuova è della stessa categoria.
 */
function aiutoPosizione(
  casuale: Casuale,
  elementi: readonly string[],
  presenti: readonly string[],
): string {
  const scelta = casuale.scegli(presenti);
  const posizione = elementi.findIndex(
    (elemento) => normalizza(elemento) === normalizza(scelta),
  );
  return `«${scelta}» era la ${ORDINALI[posizione]} parola della lista.`;
}

function costruisci(
  casuale: Casuale,
  livello: Livello,
  elementi: readonly string[],
  presenti: readonly string[],
  nuova: string,
): EsercizioGenerato {
  return esercizioMemoria(casuale, {
    tipo: "PAROLA_ASSENTE",
    livello,
    quesito: QUESITO,
    elementi,
    risposta: nuova,
    opzioni: casuale.mescola([nuova, ...presenti]),
    aiuti: [
      "Ripensa a tutte le parole della lista.",
      aiutoPosizione(casuale, elementi, presenti),
    ],
  });
}

function crea(
  casuale: Casuale,
  livello: Livello,
): EsercizioGenerato | undefined {
  const lista = listaDiParole(casuale, livello, elementiDelLivello(livello), 1);
  if (!lista) return undefined;
  const assenti = paroleAssenti(lista, livello);
  if (assenti.length === 0) return undefined;
  const elementi = lista.parole.map((parola) =>
    maiuscolaIniziale(parola.parola),
  );
  const presenti = casuale.campiona(elementi, opzioniDelLivello(livello) - 1);
  return costruisci(
    casuale,
    livello,
    elementi,
    presenti,
    maiuscolaIniziale(casuale.scegli(assenti).parola),
  );
}

function genera(casuale: Casuale, livello: Livello): EsercizioGenerato {
  let ultimo: EsercizioGenerato | undefined;
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    ultimo = crea(casuale, livello) ?? ultimo;
    if (ultimo && esercizioAccettabile(ultimo, risolvi)) return ultimo;
  }
  return ultimoCandidato(ultimo, "PAROLA_ASSENTE", livello);
}

/** Le opzioni che non compaiono tra gli elementi memorizzati. */
function risolvi(esercizio: EsercizioGenerato): string[] {
  const elementi = elementiDi(esercizio);
  return esercizio.opzioniRisposta.filter(
    (opzione) => !elementi.includes(normalizza(opzione)),
  );
}

/** 1 + (elementi − 3) + 0,25 · [parola nuova della stessa categoria] + 0,2 · (familiarità media − 1). */
function stimaDifficolta(esercizio: EsercizioGenerato): number {
  const elementi = elementiDi(esercizio);
  const nuove = risolvi(esercizio);
  const stessaCategoria =
    categoriaComune([...elementi, ...nuove]) !== undefined;
  return limitaDifficolta(
    1 +
      (elementi.length - 3) +
      PESO_STESSA_CATEGORIA * Number(stessaCategoria) +
      PESO_FAMILIARITA * (familiaritaMedia(elementi) - 1),
  );
}

/** Sostituisce la parola nuova con un'altra assente dalla lista. */
function muta(
  esercizio: EsercizioGenerato,
  casuale: Casuale,
): EsercizioGenerato {
  const livello = esercizio.livelloDifficolta;
  const elementi = esercizio.memorizzazione?.elementi ?? [];
  const nuova = esercizio.rispostaCorretta;
  const presenti = esercizio.opzioniRisposta.filter(
    (opzione) => normalizza(opzione) !== normalizza(nuova),
  );
  const banca = bancaDellaLista(elementi, livello);
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    const sostituta = maiuscolaIniziale(casuale.scegli(banca).parola);
    if (
      normalizza(sostituta) === normalizza(nuova) ||
      !regoleListaRispettate(elementi, [sostituta], livello)
    )
      continue;
    const mutato = costruisci(casuale, livello, elementi, presenti, sostituta);
    if (
      mutato.chiave !== esercizio.chiave &&
      esercizioAccettabile(mutato, risolvi)
    )
      return mutato;
  }
  // Nessuna variante valida a portata: un esercizio nuovo dello stesso tipo e livello.
  return genera(casuale, livello);
}

export const PAROLA_ASSENTE = famigliaMemoria("PAROLA_ASSENTE", LIVELLI, {
  genera,
  risolvi,
  stimaDifficolta,
  muta,
});
