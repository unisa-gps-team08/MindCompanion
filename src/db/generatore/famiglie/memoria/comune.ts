import type { Categoria } from "../../banche/categorie";
import {
  categoria,
  paroleDi,
  parolaDi,
  radiciDi,
  sottocategorie,
} from "../../banche/indici";
import { PAROLE, type Parola } from "../../banche/parole";
import { PARAMETRI_LIVELLO } from "../../configurazione";
import { impronta, normalizza } from "../../normalizza";
import {
  type Casuale,
  type EsercizioGenerato,
  type FamigliaEsercizio,
  type Livello,
  type TipoEsercizio,
} from "../../tipi";
import { apertureAiuti, familiaritaAmmessa } from "../linguaggio/comune";

// Funzioni condivise dalle famiglie di Memoria (#90). Il paziente vede gli elementi per i secondi
// del livello, poi solo quesito e opzioni: il quesito riguarda sempre la lista nascosta.

/** Da questo livello le parole della lista sono della stessa sottocategoria (issue #90). */
export const LIVELLO_STESSA_CATEGORIA = 4;

/** Posizioni nella lista, per gli aiuti e per POSIZIONE_PAROLA (al massimo 7 elementi). */
export const ORDINALI = [
  "prima",
  "seconda",
  "terza",
  "quarta",
  "quinta",
  "sesta",
  "settima",
] as const;

/** Oggetto famiglia di Memoria. */
export function famigliaMemoria(
  tipo: TipoEsercizio,
  livelliSupportati: readonly Livello[],
  funzioni: Pick<
    FamigliaEsercizio,
    "genera" | "risolvi" | "stimaDifficolta" | "muta"
  >,
): FamigliaEsercizio {
  return { tipo, area: "MEMORIA", livelliSupportati, ...funzioni };
}

/** Numero di opzioni del livello (configurazione.ts). */
export function opzioniDelLivello(livello: Livello): number {
  return PARAMETRI_LIVELLO[livello].opzioni;
}

/** Elementi da memorizzare al livello (configurazione.ts). */
export function elementiDelLivello(livello: Livello): number {
  return PARAMETRI_LIVELLO[livello].elementiDaMemorizzare;
}

/**
 * Esercizio di Memoria con i secondi del livello. Nella chiave gli elementi restano in ordine,
 * perché l'ordine fa parte di ciò che si ricorda; le opzioni no, perché mostrarle in un altro
 * ordine non crea un esercizio nuovo.
 */
export function esercizioMemoria(
  casuale: Casuale,
  dati: {
    tipo: TipoEsercizio;
    livello: Livello;
    quesito: string;
    elementi: readonly string[];
    risposta: string;
    opzioni: readonly string[];
    aiuti: readonly [string, string];
  },
): EsercizioGenerato {
  const [primaApertura, secondaApertura] = apertureAiuti(casuale);
  return {
    area: "MEMORIA",
    tipo: dati.tipo,
    livelloDifficolta: dati.livello,
    quesito: dati.quesito,
    memorizzazione: {
      elementi: [...dati.elementi],
      secondi: PARAMETRI_LIVELLO[dati.livello].secondiMemorizzazione,
    },
    opzioniRisposta: [...dati.opzioni],
    rispostaCorretta: dati.risposta,
    aiuti: [
      `${primaApertura} ${dati.aiuti[0]}`,
      `${secondaApertura} ${dati.aiuti[1]}`,
    ],
    chiave: impronta(
      dati.tipo,
      dati.quesito,
      String(dati.elementi.length),
      ...dati.elementi,
      ...dati.opzioni.map(normalizza).sort(),
    ),
  };
}

/** Elementi memorizzati, normalizzati; errore se l'esercizio non ne ha. */
export function elementiDi(esercizio: EsercizioGenerato): string[] {
  const elementi = esercizio.memorizzazione?.elementi ?? [];
  if (elementi.length === 0)
    throw new Error(`${esercizio.tipo}: memorizzazione mancante`);
  return elementi.map(normalizza);
}

/** Vero se i due testi sono uguali o uno contiene l'altro ("pane" e "panettone"). */
function siSovrappongono(a: string, b: string): boolean {
  const [x, y] = [normalizza(a), normalizza(b)];
  return x.includes(y) || y.includes(x);
}

/** Vero se `testo` non si sovrappone a nessuno dei `presenti`. */
export function compatibile(
  testo: string,
  presenti: readonly string[],
): boolean {
  return presenti.every((presente) => !siSovrappongono(testo, presente));
}

/** Vero se gli elementi sono tutti diversi e nessuno è contenuto in un altro. */
export function elementiDistinti(testi: readonly string[]): boolean {
  return testi.every((testo, i) => compatibile(testo, testi.slice(i + 1)));
}

/**
 * Sceglie `quante` voci a caso tra le candidate, compatibili tra loro e con `presenti`, che
 * rispettano `ammessa`. `undefined` se non bastano.
 */
export function scegliCompatibili<T>(
  casuale: Casuale,
  candidate: readonly T[],
  quante: number,
  testo: (voce: T) => string,
  presenti: readonly string[] = [],
  ammessa: (voce: T, scelte: readonly T[]) => boolean = () => true,
): T[] | undefined {
  const scelte: T[] = [];
  for (const voce of casuale.mescola(candidate)) {
    if (scelte.length === quante) break;
    if (
      compatibile(testo(voce), [...presenti, ...scelte.map(testo)]) &&
      ammessa(voce, scelte)
    )
      scelte.push(voce);
  }
  return scelte.length === quante ? scelte : undefined;
}

/** Lista di parole del livello e, da L4, la sottocategoria che le accomuna. */
export type ListaParole = { parole: Parola[]; categoria?: Categoria };

/** Parole con la familiarità ammessa al livello. */
export function paroleDelLivello(livello: Livello): Parola[] {
  const { minima, massima } = familiaritaAmmessa(livello);
  return PAROLE.filter(
    (parola) => parola.familiarita >= minima && parola.familiarita <= massima,
  );
}

/** Vero se le due parole non hanno aree in comune. */
function areeDiverse(parola: Parola, altre: readonly Parola[]): boolean {
  const aree = radiciDi(parola);
  return altre.every((altra) =>
    [...radiciDi(altra)].every((area) => !aree.has(area)),
  );
}

/**
 * Lista di `quante` parole con la familiarità del livello: a L1–L3 di aree tutte diverse, da L4
 * della stessa sottocategoria. La sottocategoria deve avere `riserva` parole in più, per i
 * distrattori della stessa categoria.
 */
export function listaDiParole(
  casuale: Casuale,
  livello: Livello,
  quante: number,
  riserva: number,
): ListaParole | undefined {
  if (livello < LIVELLO_STESSA_CATEGORIA) {
    const parole = scegliCompatibili(
      casuale,
      paroleDelLivello(livello),
      quante,
      (p) => p.parola,
      [],
      areeDiverse,
    );
    return parole && { parole };
  }
  const { minima, massima } = familiaritaAmmessa(livello);
  const adatte = sottocategorie().filter(
    (c) => paroleDi(c.id, minima, massima).length >= quante + riserva,
  );
  if (adatte.length === 0) return undefined;
  const scelta = casuale.scegli(adatte);
  const parole = scegliCompatibili(
    casuale,
    paroleDi(scelta.id, minima, massima),
    quante,
    (p) => p.parola,
  );
  return parole && { parole, categoria: scelta };
}

/**
 * Parole assenti dalla lista e compatibili con essa: da L4 della stessa sottocategoria, a L1–L3
 * di aree che la lista non usa.
 */
export function paroleAssenti(lista: ListaParole, livello: Livello): Parola[] {
  const testi = lista.parole.map((p) => p.parola);
  const fuori = (parola: Parola) =>
    !testi.includes(parola.parola) && compatibile(parola.parola, testi);
  if (lista.categoria) {
    const { minima, massima } = familiaritaAmmessa(livello);
    return paroleDi(lista.categoria.id, minima, massima).filter(fuori);
  }
  return paroleDelLivello(livello).filter(
    (parola) => fuori(parola) && areeDiverse(parola, lista.parole),
  );
}

/** Sottocategoria comune a tutte le parole indicate, se esiste e se sono tutte nella banca. */
export function categoriaComune(
  testi: readonly string[],
): Categoria | undefined {
  const parole = testi.map(parolaDi);
  if (parole.some((parola) => parola === undefined)) return undefined;
  const [prima, ...altre] = parole as Parola[];
  const id = prima.categorie.find((candidata) =>
    altre.every((parola) => parola.categorie.includes(candidata)),
  );
  return id ? categoria(id) : undefined;
}

/** Familiarità media delle parole riconosciute nella banca; 1 se nessuna lo è. */
export function familiaritaMedia(testi: readonly string[]): number {
  const valori = testi.flatMap((testo) => {
    const parola = parolaDi(testo);
    return parola ? [parola.familiarita] : [];
  });
  return valori.length === 0
    ? 1
    : valori.reduce((a, b) => a + b, 0) / valori.length;
}

/** Parole tra cui scegliere un sostituto: da L4 della sottocategoria della lista, prima tutte quelle del livello. */
export function bancaDellaLista(
  elementi: readonly string[],
  livello: Livello,
): Parola[] {
  const comune =
    livello >= LIVELLO_STESSA_CATEGORIA ? categoriaComune(elementi) : undefined;
  if (!comune) return paroleDelLivello(livello);
  const { minima, massima } = familiaritaAmmessa(livello);
  return paroleDi(comune.id, minima, massima);
}

/**
 * Regole delle liste (issue #90) su elementi e parole assenti mostrate come opzioni: tutto
 * distinto e senza parole contenute in altre, familiarità del livello, a L1–L3 aree tutte diverse
 * (anche tra lista e assenti), da L4 una sottocategoria comune a lista e assenti.
 */
export function regoleListaRispettate(
  elementi: readonly string[],
  assenti: readonly string[],
  livello: Livello,
): boolean {
  if (!elementiDistinti([...elementi, ...assenti])) return false;
  const lista = elementi.map(parolaDi);
  const fuori = assenti.map(parolaDi);
  if (lista.some((p) => p === undefined) || fuori.some((p) => p === undefined))
    return false;
  const paroleLista = lista as Parola[];
  const { minima, massima } = familiaritaAmmessa(livello);
  if (
    paroleLista.some((p) => p.familiarita < minima || p.familiarita > massima)
  )
    return false;
  if (livello >= LIVELLO_STESSA_CATEGORIA)
    return categoriaComune([...elementi, ...assenti]) !== undefined;
  return (
    paroleLista.every((parola, i) =>
      areeDiverse(parola, paroleLista.slice(i + 1)),
    ) && (fuori as Parola[]).every((parola) => areeDiverse(parola, paroleLista))
  );
}
