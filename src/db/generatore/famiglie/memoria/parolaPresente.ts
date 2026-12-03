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
  scegliCompatibili,
  type ListaParole,
} from "./comune";

// PAROLA_PRESENTE (#90): dopo aver visto una lista di parole, il paziente sceglie l'unica
// opzione che era nella lista. Da L4 i distrattori sono della stessa sottocategoria della lista.

const QUESITO = "Quale di queste parole era nella lista?";
/**
 * Taratura dei pesi dell'issue (0,5 e 0,25): a L4 la categoria comune c'è sempre e con quei pesi
 * la media arriva a 4,74. Con 0,25 e 0,2 resta entro mezzo punto da ogni livello.
 */
const PESO_STESSA_CATEGORIA = 0.25;
const PESO_FAMILIARITA = 0.2;

function costruisci(
  casuale: Casuale,
  livello: Livello,
  elementi: readonly string[],
  risposta: string,
  distrattori: readonly string[],
): EsercizioGenerato {
  const posizione = elementi.findIndex(
    (elemento) => normalizza(elemento) === normalizza(risposta),
  );
  return esercizioMemoria(casuale, {
    tipo: "PAROLA_PRESENTE",
    livello,
    quesito: QUESITO,
    elementi,
    risposta,
    opzioni: casuale.mescola([risposta, ...distrattori]),
    aiuti: [
      "Prova a ripetere la lista dall'inizio.",
      `Era la ${ORDINALI[posizione]} parola della lista.`,
    ],
  });
}

function crea(
  casuale: Casuale,
  livello: Livello,
): EsercizioGenerato | undefined {
  const servono = opzioniDelLivello(livello) - 1;
  const lista: ListaParole | undefined = listaDiParole(
    casuale,
    livello,
    elementiDelLivello(livello),
    servono,
  );
  if (!lista) return undefined;
  const elementi = lista.parole.map((parola) =>
    maiuscolaIniziale(parola.parola),
  );
  const distrattori = scegliCompatibili(
    casuale,
    paroleAssenti(lista, livello),
    servono,
    (parola) => parola.parola,
  );
  if (!distrattori) return undefined;
  return costruisci(
    casuale,
    livello,
    elementi,
    casuale.scegli(elementi),
    distrattori.map((p) => maiuscolaIniziale(p.parola)),
  );
}

function genera(casuale: Casuale, livello: Livello): EsercizioGenerato {
  let ultimo: EsercizioGenerato | undefined;
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    ultimo = crea(casuale, livello) ?? ultimo;
    if (ultimo && esercizioAccettabile(ultimo, risolvi)) return ultimo;
  }
  return ultimoCandidato(ultimo, "PAROLA_PRESENTE", livello);
}

/** Le opzioni che compaiono tra gli elementi memorizzati. */
function risolvi(esercizio: EsercizioGenerato): string[] {
  const elementi = elementiDi(esercizio);
  return esercizio.opzioniRisposta.filter((opzione) =>
    elementi.includes(normalizza(opzione)),
  );
}

/** Vero se lista e distrattori condividono una sottocategoria. */
function distrattoriStessaCategoria(esercizio: EsercizioGenerato): boolean {
  const elementi = elementiDi(esercizio);
  const distrattori = esercizio.opzioniRisposta.filter(
    (opzione) => !elementi.includes(normalizza(opzione)),
  );
  return categoriaComune([...elementi, ...distrattori]) !== undefined;
}

/** 1 + (elementi − 3) + 0,25 · [distrattori della stessa categoria] + 0,2 · (familiarità media − 1). */
function stimaDifficolta(esercizio: EsercizioGenerato): number {
  const elementi = elementiDi(esercizio);
  return limitaDifficolta(
    1 +
      (elementi.length - 3) +
      PESO_STESSA_CATEGORIA * Number(distrattoriStessaCategoria(esercizio)) +
      PESO_FAMILIARITA * (familiaritaMedia(elementi) - 1),
  );
}

/** Sostituisce una parola della lista che non è la risposta, oppure un distrattore. */
function muta(
  esercizio: EsercizioGenerato,
  casuale: Casuale,
): EsercizioGenerato {
  const livello = esercizio.livelloDifficolta;
  const elementi = esercizio.memorizzazione?.elementi ?? [];
  const risposta = esercizio.rispostaCorretta;
  const distrattori = esercizio.opzioniRisposta.filter(
    (opzione) => normalizza(opzione) !== normalizza(risposta),
  );
  const altriElementi = elementi.filter(
    (elemento) => normalizza(elemento) !== normalizza(risposta),
  );
  const banca = bancaDellaLista(elementi, livello);
  for (
    let tentativo = 0;
    tentativo < TENTATIVI_FAMIGLIA && altriElementi.length > 0;
    tentativo++
  ) {
    const sostituta = maiuscolaIniziale(casuale.scegli(banca).parola);
    const sullaLista = casuale.numero() < 0.5;
    const vecchia = casuale.scegli(sullaLista ? altriElementi : distrattori);
    const nuoviElementi = sullaLista
      ? elementi.map((e) => (e === vecchia ? sostituta : e))
      : [...elementi];
    const nuoviDistrattori = sullaLista
      ? distrattori
      : distrattori.map((d) => (d === vecchia ? sostituta : d));
    if (!regoleListaRispettate(nuoviElementi, nuoviDistrattori, livello))
      continue;
    const mutato = costruisci(
      casuale,
      livello,
      nuoviElementi,
      risposta,
      nuoviDistrattori,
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

export const PAROLA_PRESENTE = famigliaMemoria("PAROLA_PRESENTE", LIVELLI, {
  genera,
  risolvi,
  stimaDifficolta,
  muta,
});
