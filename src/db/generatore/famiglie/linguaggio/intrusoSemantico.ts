import type { Categoria } from "../../banche/categorie";
import {
  categoria,
  categorieConAntenati,
  paroleDi,
  parolaDi,
  radice,
  radiciDi,
  sorelle,
  sottocategorie,
} from "../../banche/indici";
import type { Parola } from "../../banche/parole";
import {
  PARAMETRI_LIVELLO,
  type DistanzaCategorie,
} from "../../configurazione";
import { impronta, normalizza } from "../../normalizza";
import { type Casuale, type EsercizioGenerato, type Livello } from "../../tipi";
import {
  TENTATIVI_FAMIGLIA,
  apertureAiuti,
  elencoTraVirgolette,
  esercizioAccettabile,
  famigliaLinguaggio,
  familiaritaAmmessa,
  limitaDifficolta,
  maiuscolaIniziale,
  ultimoCandidato,
} from "./comune";

// INTRUSO_SEMANTICO (#88): tra le opzioni, tutte le parole tranne una appartengono a una
// categoria A; l'intruso viene da B. L1–L2: B in un'altra area; da L3: B sorella di A.

const QUESITO = "Seleziona la parola che non appartiene al gruppo:";
const NUMERI_IN_LETTERE: Readonly<Record<number, string>> = {
  2: "Due",
  3: "Tre",
  4: "Quattro",
};

type Scelta = { intruso: Parola; categoriaGruppo: Categoria };

/** Vero se la parola può fare da intruso rispetto alla categoria del gruppo. */
function intrusoAmmesso(
  parola: Parola,
  gruppo: Categoria,
  distanza: DistanzaCategorie,
): boolean {
  const categorie = categorieConAntenati(parola);
  return distanza === "AREE_DIVERSE"
    ? !categorie.has(radice(gruppo.id))
    : !categorie.has(gruppo.id);
}

/** Categorie da cui può venire l'intruso. */
function categorieIntruso(
  gruppo: Categoria,
  distanza: DistanzaCategorie,
): Categoria[] {
  return distanza === "AREE_DIVERSE"
    ? sottocategorie().filter((altra) => radice(altra.id) !== radice(gruppo.id))
    : sorelle(gruppo.id);
}

/** Parole che possono stare nel gruppo: della categoria A e senza sottocategorie in comune con l'intruso. */
function paroleGruppo(
  gruppo: Categoria,
  livello: Livello,
  intruso: Parola,
): Parola[] {
  const { minima, massima } = familiaritaAmmessa(livello);
  return paroleDi(gruppo.id, minima, massima).filter(
    (parola) => !parola.categorie.some((id) => intruso.categorie.includes(id)),
  );
}

function paroleIntruso(
  da: Categoria,
  gruppo: Categoria,
  livello: Livello,
): Parola[] {
  const { distanzaCategorie, familiaritaMassima } = PARAMETRI_LIVELLO[livello];
  return paroleDi(da.id, 1, familiaritaMassima).filter((parola) =>
    intrusoAmmesso(parola, gruppo, distanzaCategorie),
  );
}

/** Categoria che accomuna le parole del gruppo e non l'intruso: è quella citata negli aiuti. */
function categoriaComune(
  gruppo: readonly Parola[],
  intruso: Parola,
): Categoria | undefined {
  const [prima, ...altre] = gruppo;
  const id = prima?.categorie.find(
    (candidata) =>
      altre.every((parola) => parola.categorie.includes(candidata)) &&
      !intruso.categorie.includes(candidata),
  );
  return id ? categoria(id) : undefined;
}

function costruisci(
  casuale: Casuale,
  livello: Livello,
  opzioni: readonly Parola[],
  intruso: Parola,
): EsercizioGenerato {
  const gruppo = opzioni.filter((parola) => parola !== intruso);
  const comune = categoriaComune(gruppo, intruso);
  const nome = comune?.plurale ?? "dello stesso tipo";
  const [primaApertura, secondaApertura] = apertureAiuti(casuale);
  const testiOpzioni = opzioni.map((parola) =>
    maiuscolaIniziale(parola.parola),
  );
  return {
    area: "LINGUAGGIO",
    tipo: "INTRUSO_SEMANTICO",
    livelloDifficolta: livello,
    quesito: QUESITO,
    opzioniRisposta: testiOpzioni,
    rispostaCorretta: maiuscolaIniziale(intruso.parola),
    aiuti: [
      `${primaApertura} ${NUMERI_IN_LETTERE[gruppo.length]} parole indicano ${nome}, una no.`,
      `${secondaApertura} ${elencoTraVirgolette(
        gruppo.map((parola) => parola.parola),
        true,
      )} sono ${nome}.`,
    ],
    chiave: impronta(
      "INTRUSO_SEMANTICO",
      ...testiOpzioni.map(normalizza).sort(),
    ),
  };
}

function haRispostaAttesa(esercizio: EsercizioGenerato): boolean {
  return esercizioAccettabile(esercizio, risolvi);
}

function scegliGruppo(casuale: Casuale, livello: Livello): Scelta | undefined {
  const { opzioni, distanzaCategorie } = PARAMETRI_LIVELLO[livello];
  const { minima, massima } = familiaritaAmmessa(livello);
  const candidate = sottocategorie().filter(
    (gruppo) =>
      paroleDi(gruppo.id, minima, massima).length >= opzioni - 1 &&
      categorieIntruso(gruppo, distanzaCategorie).some(
        (da) => paroleIntruso(da, gruppo, livello).length > 0,
      ),
  );
  if (candidate.length === 0) return undefined;
  const categoriaGruppo = casuale.scegli(candidate);
  const da = casuale.scegli(
    categorieIntruso(categoriaGruppo, distanzaCategorie).filter(
      (altra) => paroleIntruso(altra, categoriaGruppo, livello).length > 0,
    ),
  );
  const intruso = casuale.scegli(paroleIntruso(da, categoriaGruppo, livello));
  return { intruso, categoriaGruppo };
}

function genera(casuale: Casuale, livello: Livello): EsercizioGenerato {
  let ultimo: EsercizioGenerato | undefined;
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    const scelta = scegliGruppo(casuale, livello);
    if (!scelta) break;
    const { intruso, categoriaGruppo } = scelta;
    const candidatiGruppo = paroleGruppo(categoriaGruppo, livello, intruso);
    if (candidatiGruppo.length < PARAMETRI_LIVELLO[livello].opzioni - 1)
      continue;
    const gruppo = casuale.campiona(
      candidatiGruppo,
      PARAMETRI_LIVELLO[livello].opzioni - 1,
    );
    ultimo = costruisci(
      casuale,
      livello,
      casuale.mescola([...gruppo, intruso]),
      intruso,
    );
    if (haRispostaAttesa(ultimo)) return ultimo;
  }
  return ultimoCandidato(ultimo, "INTRUSO_SEMANTICO", livello);
}

/**
 * Un'opzione è una risposta valida se le altre condividono almeno una categoria, antenati
 * compresi, che lei non ha. Una parola fuori dalla banca rende l'esercizio non verificabile.
 */
function risolvi(esercizio: EsercizioGenerato): string[] {
  const categorie = esercizio.opzioniRisposta.map((opzione) => {
    const parola = parolaDi(opzione);
    if (!parola) throw new Error(`Parola fuori dalla banca: ${opzione}`);
    return categorieConAntenati(parola);
  });
  return esercizio.opzioniRisposta.filter((_, indice) => {
    const altre = categorie.filter((__, altro) => altro !== indice);
    const [prima, ...resto] = altre;
    return [...(prima ?? [])].some(
      (id) =>
        resto.every((insieme) => insieme.has(id)) && !categorie[indice].has(id),
    );
  });
}

/** 1 + 1,25·[stessa area] + 0,75·(familiarità media − 1) + 0,75·(opzioni − 3). */
function stimaDifficolta(esercizio: EsercizioGenerato): number {
  const parole = esercizio.opzioniRisposta
    .map(parolaDi)
    .filter((parola): parola is Parola => parola !== undefined);
  if (parole.length === 0) return 3;
  const familiaritaMedia =
    parole.reduce((somma, parola) => somma + parola.familiarita, 0) /
    parole.length;
  const [prima, ...altre] = parole.map(radiciDi);
  const stessaArea = [...prima].some((area) =>
    altre.every((radici) => radici.has(area)),
  );
  return limitaDifficolta(
    1 +
      1.25 * Number(stessaArea) +
      0.75 * (familiaritaMedia - 1) +
      0.75 * (esercizio.opzioniRisposta.length - 3),
  );
}

/** Sostituisce una parola del gruppo con un'altra della stessa categoria, oppure l'intruso. */
function muta(
  esercizio: EsercizioGenerato,
  casuale: Casuale,
): EsercizioGenerato {
  const livello = esercizio.livelloDifficolta;
  const opzioni = esercizio.opzioniRisposta.map(parolaDi);
  const intruso = parolaDi(esercizio.rispostaCorretta);
  if (
    intruso &&
    opzioni.every((parola): parola is Parola => parola !== undefined)
  ) {
    const gruppo = opzioni.filter((parola) => parola !== intruso);
    const comune = categoriaComune(gruppo, intruso);
    for (
      let tentativo = 0;
      comune && tentativo < TENTATIVI_FAMIGLIA;
      tentativo++
    ) {
      const cambiaIntruso = casuale.numero() < 0.5;
      const indice = cambiaIntruso
        ? opzioni.indexOf(intruso)
        : opzioni.indexOf(casuale.scegli(gruppo));
      const candidate = cambiaIntruso
        ? paroleIntruso(
            categoria(casuale.scegli(intruso.categorie)),
            comune,
            livello,
          )
        : paroleGruppo(comune, livello, intruso);
      const nuove = candidate.filter((parola) => !opzioni.includes(parola));
      if (nuove.length === 0) continue;
      const nuova = casuale.scegli(nuove);
      const mutate = opzioni.map((parola, posizione) =>
        posizione === indice ? nuova : parola,
      );
      const mutato = costruisci(
        casuale,
        livello,
        mutate,
        cambiaIntruso ? nuova : intruso,
      );
      if (mutato.chiave !== esercizio.chiave && haRispostaAttesa(mutato))
        return mutato;
    }
  }
  // Nessuna variante univoca a portata: un esercizio nuovo dello stesso tipo e livello.
  return genera(casuale, livello);
}

export const INTRUSO_SEMANTICO = famigliaLinguaggio("INTRUSO_SEMANTICO", {
  genera,
  risolvi,
  stimaDifficolta,
  muta,
});
