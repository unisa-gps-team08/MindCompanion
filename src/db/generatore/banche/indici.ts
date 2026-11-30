import { normalizza } from "../normalizza";
import { CATEGORIE, type Categoria, type IdCategoria } from "./categorie";
import { PAROLE, type Familiarita, type Parola } from "./parole";

// Indici sulle banche (#88), calcolati una sola volta al primo uso: le famiglie li interrogano
// a ogni gene, migliaia di volte per sessione.

type Indici = {
  categorie: ReadonlyMap<string, Categoria>;
  categoriePerNome: ReadonlyMap<string, Categoria>;
  parole: ReadonlyMap<string, Parola>;
  conAntenati: ReadonlyMap<string, ReadonlySet<string>>;
  paroleDiCategoria: ReadonlyMap<string, readonly Parola[]>;
};

let indici: Indici | undefined;

function antenati(id: string, categorie: ReadonlyMap<string, Categoria>): string[] {
  const catena: string[] = [];
  for (let corrente = categorie.get(id); corrente; corrente = corrente.padre ? categorie.get(corrente.padre) : undefined) {
    catena.push(corrente.id);
  }
  return catena;
}

function costruisciIndici(): Indici {
  const categorie = new Map<string, Categoria>(CATEGORIE.map((categoria) => [categoria.id, categoria]));
  const categoriePerNome = new Map<string, Categoria>(CATEGORIE.map((categoria) => [normalizza(categoria.nome), categoria]));
  const parole = new Map(PAROLE.map((parola) => [normalizza(parola.parola), parola]));
  const conAntenati = new Map(
    PAROLE.map((parola) => [parola.parola, new Set(parola.categorie.flatMap((id) => antenati(id, categorie)))]),
  );
  const paroleDiCategoria = new Map<string, Parola[]>();
  for (const parola of PAROLE) {
    for (const id of parola.categorie) paroleDiCategoria.set(id, [...(paroleDiCategoria.get(id) ?? []), parola]);
  }
  return { categorie, categoriePerNome, parole, conAntenati, paroleDiCategoria };
}

function leggiIndici(): Indici {
  indici ??= costruisciIndici();
  return indici;
}

/** Categoria con l'id indicato; lancia un errore se l'id non esiste. */
export function categoria(id: string): Categoria {
  const trovata = leggiIndici().categorie.get(id);
  if (!trovata) throw new Error(`Categoria sconosciuta: ${id}`);
  return trovata;
}

/** Categoria con il nome mostrato al paziente, confrontato dopo normalizza. */
export function categoriaPerNome(nome: string): Categoria | undefined {
  return leggiIndici().categoriePerNome.get(normalizza(nome));
}

/** Le sottocategorie, cioè le categorie che hanno un padre. */
export function sottocategorie(): Categoria[] {
  return CATEGORIE.filter((categoria) => categoria.padre !== undefined);
}

/** Sottocategorie con lo stesso padre, esclusa quella indicata. */
export function sorelle(id: string): Categoria[] {
  const padre = categoria(id).padre;
  return sottocategorie().filter((altra) => altra.padre === padre && altra.id !== id);
}

/** Area (categoria senza padre) a cui appartiene la categoria. */
export function radice(id: string): string {
  let corrente = categoria(id);
  while (corrente.padre) corrente = categoria(corrente.padre);
  return corrente.id;
}

/** Voce della banca per il testo indicato, confrontato dopo normalizza. */
export function parolaDi(testo: string): Parola | undefined {
  return leggiIndici().parole.get(normalizza(testo));
}

/** Tutte le categorie della parola, antenati compresi. */
export function categorieConAntenati(parola: Parola): ReadonlySet<string> {
  return leggiIndici().conAntenati.get(parola.parola) ?? new Set();
}

/** Aree a cui appartiene la parola: più di una per le parole come "fico" (frutta e alberi). */
export function radiciDi(parola: Parola): Set<string> {
  return new Set(parola.categorie.map(radice));
}

/** Parole di una sottocategoria con familiarità compresa tra `minima` e `massima`. */
export function paroleDi(id: IdCategoria | string, minima: Familiarita, massima: Familiarita): Parola[] {
  return (leggiIndici().paroleDiCategoria.get(id) ?? []).filter(
    (parola) => parola.familiarita >= minima && parola.familiarita <= massima,
  );
}
