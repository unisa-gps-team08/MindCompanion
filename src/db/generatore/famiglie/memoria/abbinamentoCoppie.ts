import { NOMI } from "../../banche/nomi";
import { CATEGORIE_OGGETTI, OGGETTI, type Oggetto } from "../../banche/oggetti";
import { normalizza } from "../../normalizza";
import { type Casuale, type EsercizioGenerato, type Livello } from "../../tipi";
import {
  TENTATIVI_FAMIGLIA,
  esercizioAccettabile,
  limitaDifficolta,
  maiuscolaIniziale,
  ultimoCandidato,
} from "../linguaggio/comune";
import {
  LIVELLO_STESSA_CATEGORIA,
  elementiDi,
  esercizioMemoria,
  famigliaMemoria,
  opzioniDelLivello,
  scegliCompatibili,
} from "./comune";

// ABBINAMENTO_COPPIE (#90): il paziente vede coppie nome–oggetto e poi dice quale oggetto aveva
// una persona. Le opzioni sono gli oggetti delle altre coppie più oggetti nuovi; da L4 tutti gli
// oggetti dell'esercizio sono della stessa categoria.

const LIVELLI_COPPIE = [2, 3, 4, 5] as const;
const COPPIE_PER_LIVELLO: Readonly<Record<Livello, number>> = {
  1: 0,
  2: 2,
  3: 3,
  4: 3,
  5: 4,
};
const SEPARATORE = " – ";
const RICONOSCI_QUESITO = /^Cosa aveva (\p{L}+)\?$/u;

/**
 * Taratura della formula dell'issue (1 + 1,25 · (coppie − 1) + 0,5 · [stessa categoria]): con la
 * base 1 la media a L3 cade proprio a +0,5 dal livello. Con 0,75 tutti i livelli stanno entro 0,25.
 */
const BASE = 0.75;
const PESO_COPPIA = 1.25;
const PESO_STESSA_CATEGORIA = 0.5;

type Coppia = { nome: string; oggetto: string };

function quesito(nome: string): string {
  return `Cosa aveva ${nome}?`;
}

function oggettoDi(testo: string): Oggetto | undefined {
  return OGGETTI.find((voce) => voce.oggetto === normalizza(testo));
}

/** Oggetti dell'esercizio: da L4 di una sola categoria, prima di categorie tutte diverse. */
function scegliOggetti(
  casuale: Casuale,
  livello: Livello,
  quanti: number,
): Oggetto[] | undefined {
  if (livello >= LIVELLO_STESSA_CATEGORIA) {
    const categoria = casuale.scegli(CATEGORIE_OGGETTI);
    return scegliCompatibili(
      casuale,
      OGGETTI.filter((voce) => voce.categoria === categoria),
      quanti,
      (v) => v.oggetto,
    );
  }
  return scegliCompatibili(
    casuale,
    OGGETTI,
    quanti,
    (v) => v.oggetto,
    [],
    (voce, scelte) =>
      scelte.every((altra) => altra.categoria !== voce.categoria),
  );
}

function costruisci(
  casuale: Casuale,
  livello: Livello,
  coppie: readonly Coppia[],
  chiesta: number,
  nuovi: readonly string[],
): EsercizioGenerato {
  const risposta = coppie[chiesta].oggetto;
  const indizio = oggettoDi(risposta)?.indizio ?? "ogni giorno";
  return esercizioMemoria(casuale, {
    tipo: "ABBINAMENTO_COPPIE",
    livello,
    quesito: quesito(coppie[chiesta].nome),
    elementi: coppie.map(
      (coppia) => `${coppia.nome}${SEPARATORE}${coppia.oggetto}`,
    ),
    risposta: maiuscolaIniziale(risposta),
    opzioni: casuale.mescola(
      [...coppie.map((c) => c.oggetto), ...nuovi].map(maiuscolaIniziale),
    ),
    aiuti: [
      "Ripensa a chi aveva ciascun oggetto.",
      `Era una cosa che si usa ${indizio}.`,
    ],
  });
}

function crea(
  casuale: Casuale,
  livello: Livello,
): EsercizioGenerato | undefined {
  const quanteCoppie = COPPIE_PER_LIVELLO[livello];
  const oggetti = scegliOggetti(casuale, livello, opzioniDelLivello(livello));
  if (!oggetti) return undefined;
  const nomi = casuale.campiona(NOMI, quanteCoppie);
  const coppie = nomi.map((nome, i) => ({ nome, oggetto: oggetti[i].oggetto }));
  const nuovi = oggetti.slice(quanteCoppie).map((voce) => voce.oggetto);
  return costruisci(
    casuale,
    livello,
    coppie,
    casuale.intero(0, quanteCoppie - 1),
    nuovi,
  );
}

function genera(casuale: Casuale, livello: Livello): EsercizioGenerato {
  let ultimo: EsercizioGenerato | undefined;
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    ultimo = crea(casuale, livello) ?? ultimo;
    if (ultimo && esercizioAccettabile(ultimo, risolvi)) return ultimo;
  }
  return ultimoCandidato(ultimo, "ABBINAMENTO_COPPIE", livello);
}

/** Coppie lette dagli elementi; errore se un elemento non è "nome – oggetto". */
function leggiCoppie(esercizio: EsercizioGenerato): Coppia[] {
  return elementiDi(esercizio).map((elemento) => {
    const parti = elemento.split(normalizza(SEPARATORE));
    if (parti.length !== 2 || parti.some((parte) => parte.trim() === "")) {
      throw new Error("ABBINAMENTO_COPPIE: coppia non riconosciuta");
    }
    return { nome: parti[0].trim(), oggetto: parti[1].trim() };
  });
}

/** Nome letto dal quesito; errore se il quesito non è quello della famiglia. */
function nomeDelQuesito(esercizio: EsercizioGenerato): string {
  const trovato = RICONOSCI_QUESITO.exec(esercizio.quesito.trim());
  if (!trovato) throw new Error("ABBINAMENTO_COPPIE: quesito non riconosciuto");
  return normalizza(trovato[1]);
}

/**
 * Le opzioni uguali all'oggetto della persona citata. Se il nome compare in più coppie, o in
 * nessuna, l'esercizio è ambiguo e il risolutore lancia un errore.
 */
function risolvi(esercizio: EsercizioGenerato): string[] {
  const nome = nomeDelQuesito(esercizio);
  const sue = leggiCoppie(esercizio).filter((coppia) => coppia.nome === nome);
  if (sue.length !== 1)
    throw new Error("ABBINAMENTO_COPPIE: nome assente o in più coppie");
  return esercizio.opzioniRisposta.filter(
    (opzione) => normalizza(opzione) === sue[0].oggetto,
  );
}

/** 0,75 + 1,25 · (coppie − 1) + 0,5 · [tutte le opzioni della stessa categoria]. */
function stimaDifficolta(esercizio: EsercizioGenerato): number {
  const coppie = leggiCoppie(esercizio).length;
  const categorie = new Set(
    esercizio.opzioniRisposta.map((opzione) => oggettoDi(opzione)?.categoria),
  );
  const stessaCategoria = categorie.size === 1 && !categorie.has(undefined);
  return limitaDifficolta(
    BASE +
      PESO_COPPIA * (coppie - 1) +
      PESO_STESSA_CATEGORIA * Number(stessaCategoria),
  );
}

/** Chiede l'oggetto di un'altra persona, oppure sostituisce un oggetto nuovo (non di una coppia). */
function muta(
  esercizio: EsercizioGenerato,
  casuale: Casuale,
): EsercizioGenerato {
  const livello = esercizio.livelloDifficolta;
  const coppie = (esercizio.memorizzazione?.elementi ?? []).map((elemento) => {
    const [nome, oggetto] = elemento.split(SEPARATORE);
    return { nome, oggetto };
  });
  const chiesta = coppie.findIndex(
    (coppia) => quesito(coppia.nome) === esercizio.quesito,
  );
  const inCoppia = new Set(coppie.map((coppia) => normalizza(coppia.oggetto)));
  const nuovi = esercizio.opzioniRisposta
    .map(normalizza)
    .filter((opzione) => !inCoppia.has(opzione));
  const categoria =
    livello >= LIVELLO_STESSA_CATEGORIA
      ? oggettoDi(coppie[0]?.oggetto ?? "")?.categoria
      : undefined;
  for (
    let tentativo = 0;
    tentativo < TENTATIVI_FAMIGLIA && chiesta >= 0;
    tentativo++
  ) {
    let mutato: EsercizioGenerato | undefined;
    if (casuale.numero() < 0.5 || nuovi.length === 0) {
      const altra = casuale.intero(0, coppie.length - 1);
      if (altra !== chiesta)
        mutato = costruisci(casuale, livello, coppie, altra, nuovi);
    } else {
      const vecchio = casuale.scegli(nuovi);
      const presenti = esercizio.opzioniRisposta.map(normalizza);
      const usate = new Set(presenti.map((p) => oggettoDi(p)?.categoria));
      const candidate = OGGETTI.filter((voce) =>
        categoria
          ? voce.categoria === categoria
          : !usate.has(voce.categoria) ||
            oggettoDi(vecchio)?.categoria === voce.categoria,
      );
      const [nuovo] =
        scegliCompatibili(casuale, candidate, 1, (v) => v.oggetto, presenti) ??
        [];
      if (nuovo)
        mutato = costruisci(
          casuale,
          livello,
          coppie,
          chiesta,
          nuovi.map((n) => (n === vecchio ? nuovo.oggetto : n)),
        );
    }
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

export const ABBINAMENTO_COPPIE = famigliaMemoria(
  "ABBINAMENTO_COPPIE",
  LIVELLI_COPPIE,
  {
    genera,
    risolvi,
    stimaDifficolta,
    muta,
  },
);
