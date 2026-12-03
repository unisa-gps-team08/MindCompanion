import type { Categoria } from "../../banche/categorie";
import {
  categoria,
  categoriaPerNome,
  categorieConAntenati,
  paroleDi,
  parolaDi,
  radice,
  radiciDi,
  sorelle,
  sottocategorie,
} from "../../banche/indici";
import { PAROLE, type Parola } from "../../banche/parole";
import { PARAMETRI_LIVELLO } from "../../configurazione";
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
  ultimoCandidato,
} from "./comune";

// CATEGORIA_PAROLA (#88): data una parola, il paziente sceglie la sua sottocategoria.
// L1–L2: distrattori da altre aree; da L3: categorie sorelle della risposta.

const QUESITO = "A quale gruppo appartiene questa parola?";

/** Categorie che possono fare da distrattore: mai una categoria della parola o un suo antenato. */
function distrattoriPossibili(
  parola: Parola,
  risposta: Categoria,
  livello: Livello,
): Categoria[] {
  const categorie = categorieConAntenati(parola);
  const candidate =
    PARAMETRI_LIVELLO[livello].distanzaCategorie === "AREE_DIVERSE"
      ? sottocategorie().filter(
          (altra) => !radiciDi(parola).has(radice(altra.id)),
        )
      : sorelle(risposta.id);
  return candidate.filter((altra) => !categorie.has(altra.id));
}

/** Risposte possibili per la parola: le sue sottocategorie con abbastanza distrattori. */
function rispostePossibili(parola: Parola, livello: Livello): Categoria[] {
  const servono = PARAMETRI_LIVELLO[livello].opzioni - 1;
  return parola.categorie
    .map(categoria)
    .filter(
      (risposta) =>
        distrattoriPossibili(parola, risposta, livello).length >= servono,
    );
}

function paroleAmmesse(livello: Livello): Parola[] {
  const { minima, massima } = familiaritaAmmessa(livello);
  return PAROLE.filter(
    (parola) => parola.familiarita >= minima && parola.familiarita <= massima,
  );
}

/** Esempi per l'aiuto 2: parole della risposta che non stanno in nessuna categoria proposta come distrattore. */
function esempi(
  casuale: Casuale,
  parola: Parola,
  risposta: Categoria,
  opzioni: readonly Categoria[],
  livello: Livello,
): string[] {
  const candidate = paroleDi(
    risposta.id,
    1,
    PARAMETRI_LIVELLO[livello].familiaritaMassima,
  ).filter(
    (altra) =>
      altra !== parola &&
      opzioni.every(
        (opzione) =>
          opzione === risposta || !categorieConAntenati(altra).has(opzione.id),
      ),
  );
  return casuale
    .campiona(candidate, Math.min(2, candidate.length))
    .map((altra) => altra.parola);
}

function costruisci(
  casuale: Casuale,
  livello: Livello,
  parola: Parola,
  risposta: Categoria,
  opzioni: readonly Categoria[],
): EsercizioGenerato {
  const [primaApertura, secondaApertura] = apertureAiuti(casuale);
  const simili = esempi(casuale, parola, risposta, opzioni, livello);
  const secondoAiuto =
    simili.length === 0
      ? `${secondaApertura} Puoi escludere «${opzioni.find((opzione) => opzione !== risposta)?.nome ?? ""}».`
      : `${secondaApertura} Anche ${elencoTraVirgolette(simili)} ${simili.length === 1 ? "è" : "sono"} nello stesso gruppo.`;
  const stimolo = parola.parola.toLocaleUpperCase("it");
  const testiOpzioni = opzioni.map((opzione) => opzione.nome);
  return {
    area: "LINGUAGGIO",
    tipo: "CATEGORIA_PAROLA",
    livelloDifficolta: livello,
    quesito: QUESITO,
    stimolo,
    opzioniRisposta: testiOpzioni,
    rispostaCorretta: risposta.nome,
    aiuti: [
      `${primaApertura} Pensa a cose simili a «${parola.parola}».`,
      secondoAiuto,
    ],
    chiave: impronta(
      "CATEGORIA_PAROLA",
      stimolo,
      ...testiOpzioni.map(normalizza).sort(),
    ),
  };
}

function haRispostaAttesa(esercizio: EsercizioGenerato): boolean {
  return esercizioAccettabile(esercizio, risolvi);
}

function genera(casuale: Casuale, livello: Livello): EsercizioGenerato {
  const servono = PARAMETRI_LIVELLO[livello].opzioni - 1;
  const ammesse = paroleAmmesse(livello);
  let ultimo: EsercizioGenerato | undefined;
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    const parola = casuale.scegli(ammesse);
    const risposte = rispostePossibili(parola, livello);
    if (risposte.length === 0) continue;
    const risposta = casuale.scegli(risposte);
    const distrattori = casuale.campiona(
      distrattoriPossibili(parola, risposta, livello),
      servono,
    );
    ultimo = costruisci(
      casuale,
      livello,
      parola,
      risposta,
      casuale.mescola([risposta, ...distrattori]),
    );
    if (haRispostaAttesa(ultimo)) return ultimo;
  }
  return ultimoCandidato(ultimo, "CATEGORIA_PAROLA", livello);
}

/** Le opzioni che sono una categoria della parola stimolo, antenati compresi. */
function risolvi(esercizio: EsercizioGenerato): string[] {
  const parola = parolaDi(esercizio.stimolo ?? "");
  if (!parola)
    throw new Error(`Parola fuori dalla banca: ${esercizio.stimolo ?? ""}`);
  const categorie = categorieConAntenati(parola);
  return esercizio.opzioniRisposta.filter((opzione) => {
    const trovata = categoriaPerNome(opzione);
    if (!trovata) throw new Error(`Categoria sconosciuta: ${opzione}`);
    return categorie.has(trovata.id);
  });
}

/** 1 + 1,25·[distrattori sorelle] + 0,75·(familiarità della parola − 1) + 0,75·(opzioni − 3). */
function stimaDifficolta(esercizio: EsercizioGenerato): number {
  const parola = parolaDi(esercizio.stimolo ?? "");
  const opzioni = esercizio.opzioniRisposta.map(categoriaPerNome);
  const padri = new Set(opzioni.map((opzione) => opzione?.padre));
  const sorelleTraLoro = padri.size === 1 && !padri.has(undefined);
  return limitaDifficolta(
    1 +
      1.25 * Number(sorelleTraLoro) +
      0.75 * ((parola?.familiarita ?? 2) - 1) +
      0.75 * (esercizio.opzioniRisposta.length - 3),
  );
}

/** Sostituisce la parola stimolo con un'altra della stessa categoria, oppure un distrattore. */
function muta(
  esercizio: EsercizioGenerato,
  casuale: Casuale,
): EsercizioGenerato {
  const livello = esercizio.livelloDifficolta;
  const parola = parolaDi(esercizio.stimolo ?? "");
  const risposta = categoriaPerNome(esercizio.rispostaCorretta);
  const opzioni = esercizio.opzioniRisposta.map(categoriaPerNome);
  if (
    parola &&
    risposta &&
    opzioni.every((opzione): opzione is Categoria => opzione !== undefined)
  ) {
    const { minima, massima } = familiaritaAmmessa(livello);
    for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
      let nuovaParola = parola;
      let nuoveOpzioni = opzioni;
      if (casuale.numero() < 0.5) {
        const candidate = paroleDi(risposta.id, minima, massima).filter(
          (altra) => altra !== parola,
        );
        if (candidate.length === 0) continue;
        nuovaParola = casuale.scegli(candidate);
      } else {
        const candidate = distrattoriPossibili(
          parola,
          risposta,
          livello,
        ).filter((altra) => !opzioni.includes(altra));
        if (candidate.length === 0) continue;
        const sostituita = casuale.scegli(
          opzioni.filter((opzione) => opzione !== risposta),
        );
        const nuova = casuale.scegli(candidate);
        nuoveOpzioni = opzioni.map((opzione) =>
          opzione === sostituita ? nuova : opzione,
        );
      }
      const mutato = costruisci(
        casuale,
        livello,
        nuovaParola,
        risposta,
        nuoveOpzioni,
      );
      if (mutato.chiave !== esercizio.chiave && haRispostaAttesa(mutato))
        return mutato;
    }
  }
  // Nessuna variante univoca a portata: un esercizio nuovo dello stesso tipo e livello.
  return genera(casuale, livello);
}

export const CATEGORIA_PAROLA = famigliaLinguaggio("CATEGORIA_PAROLA", {
  genera,
  risolvi,
  stimaDifficolta,
  muta,
});
