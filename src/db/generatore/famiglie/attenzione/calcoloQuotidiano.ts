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

// CALCOLO_QUOTIDIANO (#89): un piccolo calcolo, dalla somma di due numeri (L1) agli acquisti con
// i centesimi (L5). La situazione sta nello stimolo, la domanda nel quesito. Ogni modello di frase
// ha un'espressione regolare che lo riconosce: il risolutore rilegge i numeri dallo stimolo.

/** Unità dei valori: numeri semplici, euro interi o centesimi di euro. */
type Unita = "NUMERO" | "EURO" | "CENTESIMI";

type Modello = {
  id: string;
  livelli: readonly Livello[];
  unita: Unita;
  quesito: string;
  /** Base della difficoltà stimata (issue #89). */
  base: number;
  sottrazione: boolean;
  /** Valori nuovi nei limiti del modello e del livello. */
  crea(casuale: Casuale, livello: Livello): number[];
  /** Vero se i valori rispettano i limiti del modello (risultato positivo compreso). */
  valido(valori: readonly number[]): boolean;
  stimolo(valori: readonly number[], casuale: Casuale): string;
  riconosci: RegExp;
  /** Valori letti dai gruppi dell'espressione regolare. */
  leggi(gruppi: readonly string[]): number[];
  risultato(valori: readonly number[]): number;
  /** Risultato con un errore di operazione plausibile. */
  operazioneSbagliata(valori: readonly number[]): number;
  primoPasso(valori: readonly number[]): string;
};

const AIUTO_GENERALE = "Fai un passo alla volta.";
const PESO_SOTTRAZIONE = 0.4;
const QUANTITA = ["due", "tre", "quattro"] as const;
const OGGETTI = [
  "un libro",
  "una borsa",
  "un ombrello",
  "una sciarpa",
  "un quaderno",
  "una lampada",
] as const;
const CONSUMAZIONI = [
  "Un caffè",
  "Un cornetto",
  "Una spremuta",
  "Un giornale",
  "Una bottiglietta d'acqua",
] as const;

const INTERO = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0 });
const DECIMALE = new Intl.NumberFormat("it-IT", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Valore nel formato mostrato al paziente: "7", "13 €", "1,20 €". */
function formatta(valore: number, unita: Unita): string {
  if (unita === "NUMERO") return INTERO.format(valore);
  if (unita === "EURO") return `${INTERO.format(valore)} €`;
  return `${DECIMALE.format(valore / 100)} €`;
}

/** "1,20" → 120 centesimi. */
function centesimi(testo: string): number {
  const [euro, cent] = testo.split(",");
  return Number(euro) * 100 + Number(cent);
}

const euro = (valore: number) => formatta(valore, "EURO");
const prezzo = (valore: number) => formatta(valore, "CENTESIMI");

const MODELLI: readonly Modello[] = [
  {
    id: "SOMMA",
    livelli: [1, 2],
    unita: "NUMERO",
    quesito: "Quanto fa?",
    base: 1,
    sottrazione: false,
    // L1: risultato fino a 10; L2: risultato da 11 a 20.
    crea: (c, livello) => {
      if (livello === 1) {
        const a = c.intero(1, 9);
        return [a, c.intero(1, 10 - a)];
      }
      const a = c.intero(2, 18);
      return [a, c.intero(Math.max(1, 11 - a), 20 - a)];
    },
    valido: ([a, b]) => a >= 1 && b >= 1 && a + b <= 20,
    stimolo: ([a, b]) => `${a} + ${b}`,
    riconosci: /^(\d+) \+ (\d+)$/u,
    leggi: (g) => g.map(Number),
    risultato: ([a, b]) => a + b,
    operazioneSbagliata: ([a, b]) => Math.abs(a - b),
    primoPasso: ([a, b]) => `Parti da ${a} e aggiungi ${b}.`,
  },
  {
    id: "DIFFERENZA",
    livelli: [2],
    unita: "NUMERO",
    quesito: "Quanto fa?",
    base: 2,
    sottrazione: true,
    crea: (c) => {
      const a = c.intero(11, 20);
      return [a, c.intero(1, a - 1)];
    },
    valido: ([a, b]) => a <= 20 && b >= 1 && a - b >= 1,
    stimolo: ([a, b]) => `${a} − ${b}`,
    riconosci: /^(\d+) − (\d+)$/u,
    leggi: (g) => g.map(Number),
    risultato: ([a, b]) => a - b,
    operazioneSbagliata: ([a, b]) => a + b,
    primoPasso: ([a, b]) => `Parti da ${a} e togli ${b}.`,
  },
  {
    id: "RESTO",
    livelli: [3],
    unita: "EURO",
    quesito: "Quanti euro ti restano?",
    base: 3,
    sottrazione: true,
    crea: (c) => {
      const a = c.intero(10, 50);
      return [a, c.intero(1, a - 1)];
    },
    valido: ([a, b]) => a <= 50 && b >= 1 && a - b >= 1,
    stimolo: ([a, b]) => `Hai ${euro(a)}. Spendi ${euro(b)}.`,
    riconosci: /^Hai (\d+) €\. Spendi (\d+) €\.$/u,
    leggi: (g) => g.map(Number),
    risultato: ([a, b]) => a - b,
    operazioneSbagliata: ([a, b]) => a + b,
    primoPasso: ([a, b]) => `Prima calcola ${a} − ${b}.`,
  },
  {
    id: "TOTALE",
    livelli: [3],
    unita: "EURO",
    quesito: "Quanti euro spendi in tutto?",
    base: 3,
    sottrazione: false,
    crea: (c) => {
      const a = c.intero(2, 30);
      return [a, c.intero(1, 50 - a)];
    },
    valido: ([a, b]) => a >= 1 && b >= 1 && a + b <= 50,
    stimolo: ([a, b], c) => {
      const [primo, secondo] = c.campiona(OGGETTI, 2);
      return `Compri ${primo} da ${euro(a)} e ${secondo} da ${euro(b)}.`;
    },
    riconosci:
      /^Compri (?:un|una) \p{L}+ da (\d+) € e (?:un|una) \p{L}+ da (\d+) €\.$/u,
    leggi: (g) => g.map(Number),
    risultato: ([a, b]) => a + b,
    operazioneSbagliata: ([a, b]) => Math.abs(a - b),
    primoPasso: ([a, b]) => `Prima calcola ${a} + ${b}.`,
  },
  {
    id: "DUE_SPESE",
    livelli: [4],
    unita: "EURO",
    quesito: "Quanti euro ti restano?",
    base: 4,
    sottrazione: true,
    crea: (c) => {
      const a = c.intero(30, 100);
      const b = c.intero(1, a - 2);
      return [a, b, c.intero(1, a - b - 1)];
    },
    valido: ([a, b, c]) => a <= 100 && b >= 1 && c >= 1 && a - b - c >= 1,
    stimolo: ([a, b, c]) =>
      `Hai ${euro(a)}. Spendi ${euro(b)} e poi ${euro(c)}.`,
    riconosci: /^Hai (\d+) €\. Spendi (\d+) € e poi (\d+) €\.$/u,
    leggi: (g) => g.map(Number),
    risultato: ([a, b, c]) => a - b - c,
    operazioneSbagliata: ([a, b, c]) => a - b + c,
    primoPasso: ([a, b]) => `Prima calcola ${a} − ${b}.`,
  },
  {
    id: "AUTOBUS",
    livelli: [4],
    unita: "NUMERO",
    quesito: "Quante persone ci sono adesso?",
    base: 4,
    sottrazione: true,
    crea: (c) => {
      const a = c.intero(10, 60);
      return [a, c.intero(1, a - 1), c.intero(1, 30)];
    },
    valido: ([a, b, c]) => a <= 60 && b >= 1 && c >= 1 && a - b >= 1 && c <= 30,
    stimolo: ([a, b, c]) =>
      `Sull'autobus ci sono ${a} persone. Ne scendono ${b} e poi ne salgono ${c}.`,
    riconosci:
      /^Sull'autobus ci sono (\d+) persone\. Ne scendono (\d+) e poi ne salgono (\d+)\.$/u,
    leggi: (g) => g.map(Number),
    risultato: ([a, b, c]) => a - b + c,
    operazioneSbagliata: ([a, b, c]) => a + b - c,
    primoPasso: ([a, b]) => `Prima calcola ${a} − ${b}.`,
  },
  {
    id: "CONSUMAZIONI",
    livelli: [5],
    unita: "CENTESIMI",
    quesito: "Quanto spendi in tutto?",
    base: 5,
    sottrazione: false,
    crea: (c) => [c.intero(5, 30) * 10, c.intero(2, 4)],
    valido: ([p, n]) => p >= 50 && p <= 300 && p % 10 === 0 && n >= 2 && n <= 4,
    stimolo: ([p, n], c) =>
      `${c.scegli(CONSUMAZIONI)} costa ${prezzo(p)}. Ne prendi ${QUANTITA[n - 2]}.`,
    riconosci:
      /^(?:Un|Una) [\p{L}' ]+ costa (\d+,\d{2}) €\. Ne prendi (due|tre|quattro)\.$/u,
    leggi: ([p, n]) => [
      centesimi(p),
      QUANTITA.indexOf(n as (typeof QUANTITA)[number]) + 2,
    ],
    risultato: ([p, n]) => p * n,
    operazioneSbagliata: ([p, n]) => p * (n + 1),
    primoPasso: ([p, n]) => `Somma ${prezzo(p)} per ${QUANTITA[n - 2]} volte.`,
  },
  {
    id: "RESTO_CENTESIMI",
    livelli: [5],
    unita: "CENTESIMI",
    quesito: "Quanto ti resta?",
    base: 5,
    sottrazione: true,
    crea: (c) => {
      const a = c.intero(2, 10) * 100;
      return [a, c.intero(5, a / 10 - 1) * 10];
    },
    valido: ([a, b]) => a <= 1000 && b >= 10 && b % 10 === 0 && a - b >= 10,
    stimolo: ([a, b]) => `Hai ${prezzo(a)}. Spendi ${prezzo(b)}.`,
    riconosci: /^Hai (\d+,\d{2}) €\. Spendi (\d+,\d{2}) €\.$/u,
    leggi: (g) => g.map(centesimi),
    risultato: ([a, b]) => a - b,
    operazioneSbagliata: ([a, b]) => a - b + 100,
    primoPasso: () => "Togli prima gli euro, poi i centesimi.",
  },
];

/** Errori plausibili: ±1 (o ±10 centesimi), operazione sbagliata, poi valori vicini. Positivi e diversi dopo la formattazione. */
function opzioniCalcolo(
  casuale: Casuale,
  modello: Modello,
  valori: readonly number[],
  quante: number,
): string[] {
  const risposta = modello.risultato(valori);
  const u = modello.unita === "CENTESIMI" ? 10 : 1;
  const plausibili = [
    risposta + u,
    risposta - u,
    modello.operazioneSbagliata(valori),
    risposta + 10 * u,
  ];
  const riserva = [
    risposta - 10 * u,
    risposta + 2 * u,
    risposta - 2 * u,
    risposta + 3 * u,
    risposta + 4 * u,
  ];
  const testoRisposta = formatta(risposta, modello.unita);
  const diversi = (numeri: readonly number[]) =>
    [
      ...new Set(
        numeri.filter((n) => n > 0).map((n) => formatta(n, modello.unita)),
      ),
    ].filter((t) => t !== testoRisposta);
  const primi = diversi(plausibili);
  const scelti =
    primi.length >= quante - 1
      ? casuale.campiona(primi, quante - 1)
      : [
          ...primi,
          ...diversi(riserva)
            .filter((t) => !primi.includes(t))
            .slice(0, quante - 1 - primi.length),
        ];
  return casuale.mescola([testoRisposta, ...scelti]);
}

function costruisci(
  casuale: Casuale,
  livello: Livello,
  modello: Modello,
  valori: readonly number[],
  opzioni?: readonly string[],
): EsercizioGenerato {
  return esercizioAttenzione(casuale, {
    tipo: "CALCOLO_QUOTIDIANO",
    livello,
    quesito: modello.quesito,
    stimolo: modello.stimolo(valori, casuale),
    risposta: formatta(modello.risultato(valori), modello.unita),
    opzioni:
      opzioni ??
      opzioniCalcolo(casuale, modello, valori, opzioniDelLivello(livello)),
    aiuti: [AIUTO_GENERALE, modello.primoPasso(valori)],
  });
}

function genera(casuale: Casuale, livello: Livello): EsercizioGenerato {
  const modelli = MODELLI.filter((modello) =>
    modello.livelli.includes(livello),
  );
  let ultimo: EsercizioGenerato | undefined;
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    const modello = casuale.scegli(modelli);
    ultimo = costruisci(
      casuale,
      livello,
      modello,
      modello.crea(casuale, livello),
    );
    if (esercizioAccettabile(ultimo, risolvi)) return ultimo;
  }
  return ultimoCandidato(ultimo, "CALCOLO_QUOTIDIANO", livello);
}

/** Il solo modello che riconosce lo stimolo, con i valori riletti; errore se nessuno o più di uno. */
function modelloDi(esercizio: EsercizioGenerato): {
  modello: Modello;
  valori: number[];
} {
  const stimolo = (esercizio.stimolo ?? "").trim();
  const trovati = MODELLI.flatMap((modello) => {
    const gruppi = modello.riconosci.exec(stimolo);
    return gruppi ? [{ modello, valori: modello.leggi(gruppi.slice(1)) }] : [];
  });
  if (trovati.length !== 1)
    throw new Error("CALCOLO_QUOTIDIANO: stimolo non riconosciuto o ambiguo");
  if (trovati[0].modello.quesito !== esercizio.quesito.trim())
    throw new Error("CALCOLO_QUOTIDIANO: quesito non coerente");
  return trovati[0];
}

/** Rilegge i numeri dallo stimolo, applica la formula e confronta il risultato formattato con le opzioni. */
function risolvi(esercizio: EsercizioGenerato): string[] {
  const { modello, valori } = modelloDi(esercizio);
  const risposta = formatta(modello.risultato(valori), modello.unita);
  return esercizio.opzioniRisposta.filter(
    (opzione) => opzione.trim() === risposta,
  );
}

/** Base per modello (somma fino a 10 → 1; fino a 20 → 2; euro interi → 3; due operazioni → 4; centesimi → 5) + 0,4 · [sottrazione]. */
function stimaDifficolta(esercizio: EsercizioGenerato): number {
  const { modello, valori } = modelloDi(esercizio);
  const base =
    modello.id === "SOMMA" && modello.risultato(valori) > 10 ? 2 : modello.base;
  return limitaDifficolta(
    base + PESO_SOTTRAZIONE * Number(modello.sottrazione),
  );
}

/** Cambia uno dei numeri restando nei limiti del modello. */
function muta(
  esercizio: EsercizioGenerato,
  casuale: Casuale,
): EsercizioGenerato {
  const livello = esercizio.livelloDifficolta;
  const { modello, valori } = modelloDi(esercizio);
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    const indice = casuale.intero(0, valori.length - 1);
    const nuovi = valori.map((valore, i) =>
      i === indice ? modello.crea(casuale, livello)[indice] : valore,
    );
    if (nuovi[indice] === valori[indice] || !modello.valido(nuovi)) continue;
    const mutato = costruisci(casuale, livello, modello, nuovi);
    if (
      mutato.chiave !== esercizio.chiave &&
      esercizioAccettabile(mutato, risolvi)
    )
      return mutato;
  }
  // Nessuna variante valida a portata: un esercizio nuovo dello stesso tipo e livello.
  return genera(casuale, livello);
}

export const CALCOLO_QUOTIDIANO = famigliaAttenzione("CALCOLO_QUOTIDIANO", {
  genera,
  risolvi,
  stimaDifficolta,
  muta,
});
