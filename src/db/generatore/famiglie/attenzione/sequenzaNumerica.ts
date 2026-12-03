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

// SEQUENZA_NUMERICA (#89): il paziente trova il numero che continua la sequenza.
// L1 +1 o +2; L2 +k o −k; L3 passi più grandi o ×2; L4 passi alternati o ×3; L5 differenze crescenti.

const QUESITO = "Quale numero viene dopo?";
const SEGNAPOSTO = "?";
const MAX_NUMERO_BASSO = 100;
const MAX_NUMERO_ALTO = 200;
const LIVELLO_NUMERI_ALTI = 4;
const PESO_NUMERI_ALTI = 0.5;

type Regola = "ARITMETICA" | "GEOMETRICA" | "ALTERNATA" | "SECONDO_ORDINE";

/** Una regola compatibile con i termini mostrati e il numero che prevede. */
type Previsione = { regola: Regola; prossimo: number };

function differenze(termini: readonly number[]): number[] {
  return termini.slice(1).map((termine, i) => termine - termini[i]);
}

function tutteUguali(valori: readonly number[]): boolean {
  return valori.every((valore) => valore === valori[0]);
}

function prevediAritmetica(termini: readonly number[]): number | undefined {
  const d = differenze(termini);
  return tutteUguali(d) ? termini[termini.length - 1] + d[0] : undefined;
}

function prevediGeometrica(termini: readonly number[]): number | undefined {
  if (termini.some((termine) => termine === 0) || termini[1] % termini[0] !== 0)
    return undefined;
  const rapporto = termini[1] / termini[0];
  if (
    rapporto < 2 ||
    !termini.every(
      (termine, i) => i === 0 || termine === termini[i - 1] * rapporto,
    )
  )
    return undefined;
  return termini[termini.length - 1] * rapporto;
}

function prevediAlternata(termini: readonly number[]): number | undefined {
  const d = differenze(termini);
  if (termini.length < 5 || d[0] === d[1]) return undefined;
  if (!d.every((valore, i) => valore === d[i % 2])) return undefined;
  return termini[termini.length - 1] + d[d.length % 2];
}

function prevediSecondoOrdine(termini: readonly number[]): number | undefined {
  const d = differenze(termini);
  const d2 = differenze(d);
  if (!tutteUguali(d2) || d2[0] === 0) return undefined;
  return termini[termini.length - 1] + d[d.length - 1] + d2[0];
}

/** Tutte le regole note compatibili con i termini, ognuna con il numero che prevede. */
function regoleCompatibili(termini: readonly number[]): Previsione[] {
  const prove: [Regola, (t: readonly number[]) => number | undefined][] = [
    ["ARITMETICA", prevediAritmetica],
    ["GEOMETRICA", prevediGeometrica],
    ["ALTERNATA", prevediAlternata],
    ["SECONDO_ORDINE", prevediSecondoOrdine],
  ];
  return prove.flatMap(([regola, prevedi]) => {
    const prossimo = prevedi(termini);
    return prossimo === undefined ? [] : [{ regola, prossimo }];
  });
}

/** La previsione se tutte le regole compatibili concordano; `undefined` se nessuna o ambigua. */
function previsioneUnivoca(termini: readonly number[]): Previsione | undefined {
  const compatibili = regoleCompatibili(termini);
  if (compatibili.length === 0) return undefined;
  return compatibili.every((p) => p.prossimo === compatibili[0].prossimo)
    ? compatibili[0]
    : undefined;
}

/** Termini letti dallo stimolo "2, 4, 6, 8, ?"; errore se lo stimolo non ha questa forma. */
function terminiDelloStimolo(stimolo: string): number[] {
  const parti = stimolo.split(",").map((parte) => parte.trim());
  if (parti.length < 4 || parti[parti.length - 1] !== SEGNAPOSTO)
    throw new Error("SEQUENZA_NUMERICA: stimolo non riconosciuto");
  const termini = parti.slice(0, -1);
  if (termini.some((termine) => !/^\d+$/u.test(termine)))
    throw new Error("SEQUENZA_NUMERICA: termine non valido");
  return termini.map(Number);
}

/** Termini della sequenza per il livello: quanti se ne mostrano e la regola che li genera. */
function terminiPerLivello(casuale: Casuale, livello: Livello): number[] {
  const progressione = (
    inizio: number,
    passi: readonly number[],
    quanti: number,
  ) => {
    const termini = [inizio];
    for (let i = 1; i < quanti; i++)
      termini.push(termini[i - 1] + passi[(i - 1) % passi.length]);
    return termini;
  };
  const potenze = (inizio: number, rapporto: number, quanti: number) =>
    Array.from({ length: quanti }, (_, i) => inizio * rapporto ** i);

  switch (livello) {
    case 1:
      return progressione(casuale.intero(1, 10), [casuale.intero(1, 2)], 4);
    case 2: {
      const k = casuale.intero(2, 5);
      return casuale.numero() < 0.5
        ? progressione(casuale.intero(1, 40), [k], 4)
        : progressione(casuale.intero(5 * k + 1, 60), [-k], 4);
    }
    case 3:
      // Il ×2 parte da numeri piccoli: con cinque termini mostrati il sesto resta entro 100.
      return casuale.numero() < 0.5
        ? progressione(casuale.intero(10, 50), [casuale.intero(6, 10)], 5)
        : potenze(casuale.intero(1, 3), 2, 5);
    case 4: {
      if (casuale.numero() < 0.5) return potenze(casuale.intero(1, 2), 3, 4);
      const [a, b] = casuale.campiona([2, 3, 4, 5, 6, 7, 8, 9], 2);
      return progressione(casuale.intero(1, 150), [a, b], 5);
    }
    case 5: {
      const passo = casuale.intero(1, 3);
      const primo = casuale.intero(1, 4);
      const termini = [casuale.intero(1, 120)];
      for (let i = 1; i < 5; i++)
        termini.push(termini[i - 1] + primo + passo * (i - 1));
      return termini;
    }
  }
}

function massimoDelLivello(livello: Livello): number {
  return livello >= LIVELLO_NUMERI_ALTI ? MAX_NUMERO_ALTO : MAX_NUMERO_BASSO;
}

/** Risposta ± passo, ±1, l'ultimo termine ripetuto; se non bastano, valori vicini. Positivi e tutti diversi. */
function opzioniSequenza(
  casuale: Casuale,
  termini: readonly number[],
  risposta: number,
  quante: number,
): string[] {
  const ultimo = termini[termini.length - 1];
  const passo = Math.abs(risposta - ultimo);
  const vicini = [
    risposta + passo,
    risposta - passo,
    risposta + 1,
    risposta - 1,
    ultimo,
  ];
  const riserva = [risposta + 2, risposta - 2, risposta + 3, risposta + 4];
  const validi = (numeri: readonly number[]) => [
    ...new Set(numeri.filter((n) => n > 0 && n !== risposta)),
  ];
  const plausibili = validi(vicini);
  const scelti =
    plausibili.length >= quante - 1
      ? casuale.campiona(plausibili, quante - 1)
      : [
          ...plausibili,
          ...validi(riserva)
            .filter((n) => !plausibili.includes(n))
            .slice(0, quante - 1 - plausibili.length),
        ];
  return casuale.mescola([risposta, ...scelti]).map(String);
}

function descriviRegola(
  termini: readonly number[],
  previsione: Previsione,
): string {
  const d = differenze(termini);
  switch (previsione.regola) {
    case "ARITMETICA":
      return d[0] > 0
        ? `Ogni numero aumenta di ${d[0]}.`
        : `Ogni numero diminuisce di ${-d[0]}.`;
    case "GEOMETRICA":
      return termini[1] / termini[0] === 2
        ? "Ogni numero è il doppio del precedente."
        : "Ogni numero è il triplo del precedente.";
    case "ALTERNATA":
      return `Gli aumenti si alternano: ${d[0]} e poi ${d[1]}.`;
    case "SECONDO_ORDINE":
      return `Ogni volta l'aumento cresce di ${d[1] - d[0]}.`;
  }
}

function costruisci(
  casuale: Casuale,
  livello: Livello,
  termini: readonly number[],
  opzioni?: readonly string[],
): EsercizioGenerato | undefined {
  const previsione = previsioneUnivoca(termini);
  if (!previsione || termini.some((t) => t <= 0) || previsione.prossimo <= 0)
    return undefined;
  if (previsione.prossimo > massimoDelLivello(livello)) return undefined;
  return esercizioAttenzione(casuale, {
    tipo: "SEQUENZA_NUMERICA",
    livello,
    quesito: QUESITO,
    stimolo: [...termini, SEGNAPOSTO].join(", "),
    risposta: String(previsione.prossimo),
    opzioni:
      opzioni ??
      opzioniSequenza(
        casuale,
        termini,
        previsione.prossimo,
        opzioniDelLivello(livello),
      ),
    aiuti: [
      "Guarda di quanto cambia ogni numero.",
      descriviRegola(termini, previsione),
    ],
  });
}

function genera(casuale: Casuale, livello: Livello): EsercizioGenerato {
  let ultimo: EsercizioGenerato | undefined;
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    const candidato = costruisci(
      casuale,
      livello,
      terminiPerLivello(casuale, livello),
    );
    if (!candidato) continue;
    ultimo = candidato;
    if (esercizioAccettabile(candidato, risolvi)) return candidato;
  }
  return ultimoCandidato(ultimo, "SEQUENZA_NUMERICA", livello);
}

/** Le opzioni uguali al numero previsto; nessuna se nessuna regola è compatibile o se sono in disaccordo. */
function risolvi(esercizio: EsercizioGenerato): string[] {
  const previsione = previsioneUnivoca(
    terminiDelloStimolo(esercizio.stimolo ?? ""),
  );
  if (!previsione) return [];
  return esercizio.opzioniRisposta.filter(
    (opzione) => opzione.trim() === String(previsione.prossimo),
  );
}

/**
 * Base per regola (aumento di 1 o 2 → 1; ±k fino a 5 → 2; passo oltre 5 o ×2 → 3; alternata o ×3 → 4;
 * differenze crescenti → 5) + 0,5 · [numeri sopra 100]. Il passo oltre 5 è la taratura di L3.
 */
function stimaDifficolta(esercizio: EsercizioGenerato): number {
  const termini = terminiDelloStimolo(esercizio.stimolo ?? "");
  const previsione = previsioneUnivoca(termini);
  if (!previsione) return 3;
  const d = differenze(termini)[0];
  const base: Record<Regola, number> = {
    ARITMETICA: d > 0 && d <= 2 ? 1 : Math.abs(d) <= 5 ? 2 : 3,
    GEOMETRICA: termini[1] / termini[0] === 2 ? 3 : 4,
    ALTERNATA: 4,
    SECONDO_ORDINE: 5,
  };
  const numeriAlti = [...termini, previsione.prossimo].some(
    (t) => t > MAX_NUMERO_BASSO,
  );
  return limitaDifficolta(
    base[previsione.regola] + PESO_NUMERI_ALTI * Number(numeriAlti),
  );
}

/** Sposta tutta la sequenza mantenendo la regola (cambia il primo termine), oppure cambia un distrattore. */
function muta(
  esercizio: EsercizioGenerato,
  casuale: Casuale,
): EsercizioGenerato {
  const livello = esercizio.livelloDifficolta;
  const termini = terminiDelloStimolo(esercizio.stimolo ?? "");
  const geometrica = previsioneUnivoca(termini)?.regola === "GEOMETRICA";
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    let mutato: EsercizioGenerato | undefined;
    if (!geometrica && casuale.numero() < 0.5) {
      const spostamento = casuale.scegli([-3, -2, -1, 1, 2, 3]);
      mutato = costruisci(
        casuale,
        livello,
        termini.map((t) => t + spostamento),
      );
    } else {
      const risposta = esercizio.rispostaCorretta;
      const nuove = opzioniSequenza(
        casuale,
        termini,
        Number(risposta),
        opzioniDelLivello(livello),
      );
      const sostituita = casuale.scegli(
        esercizio.opzioniRisposta.filter((o) => o !== risposta),
      );
      const nuova = nuove.find((o) => !esercizio.opzioniRisposta.includes(o));
      if (nuova)
        mutato = costruisci(
          casuale,
          livello,
          termini,
          esercizio.opzioniRisposta.map((o) => (o === sostituita ? nuova : o)),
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

export const SEQUENZA_NUMERICA = famigliaAttenzione("SEQUENZA_NUMERICA", {
  genera,
  risolvi,
  stimaDifficolta,
  muta,
});
