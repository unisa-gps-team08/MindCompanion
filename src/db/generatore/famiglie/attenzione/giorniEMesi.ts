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
  esercizioAttenzione,
  famigliaAttenzione,
  opzioniDelLivello,
} from "./comune";

// GIORNI_E_MESI (#89): partendo da un giorno o da un mese, il paziente conta in avanti o indietro.
// "Oggi è lunedì" è un'ipotesi dell'esercizio, non un test di orientamento: la data reale non conta.

const GIORNI = [
  "lunedì",
  "martedì",
  "mercoledì",
  "giovedì",
  "venerdì",
  "sabato",
  "domenica",
] as const;
const MESI = [
  "gennaio",
  "febbraio",
  "marzo",
  "aprile",
  "maggio",
  "giugno",
  "luglio",
  "agosto",
  "settembre",
  "ottobre",
  "novembre",
  "dicembre",
] as const;
const NUMERI_IN_LETTERE = [
  "zero",
  "uno",
  "due",
  "tre",
  "quattro",
  "cinque",
  "sei",
  "sette",
  "otto",
  "nove",
  "dieci",
] as const;

type Unita = "GIORNO" | "MESE";

/** Una domanda: su giorni o mesi, di quanto ci si sposta e con quale difficoltà (issue #89). */
type Domanda = { unita: Unita; spostamento: number; difficolta: number };

const STIMOLO_GIORNO = /^Oggi è (\p{L}+)\.$/u;
const STIMOLO_MESE = /^Questo mese è (\p{L}+)\.$/u;

function quesitoDi(domanda: Domanda): string {
  const { unita, spostamento } = domanda;
  const n = NUMERI_IN_LETTERE[Math.abs(spostamento)];
  if (unita === "GIORNO") {
    if (spostamento === 1) return "Che giorno sarà domani?";
    return spostamento > 0
      ? `Che giorno sarà fra ${n} giorni?`
      : `Che giorno era ${n} giorni fa?`;
  }
  if (spostamento === 1) return "Che mese viene dopo?";
  if (spostamento === -1) return "Che mese c'era prima?";
  return `Che mese sarà fra ${n} mesi?`;
}

/** Difficoltà per tipo di domanda: domani 1, mese vicino 2, 2–4 giorni 3, indietro o 2 mesi 4, oltre 4 giorni o 3+ mesi 5. */
function difficoltaDi(unita: Unita, spostamento: number): number {
  if (unita === "GIORNO") {
    if (spostamento === 1) return 1;
    if (spostamento < 0) return 4;
    return spostamento <= 4 ? 3 : 5;
  }
  if (Math.abs(spostamento) === 1) return 2;
  return spostamento === 2 ? 4 : 5;
}

/** Domanda e il suo spostamento riletti dal quesito; `undefined` se il quesito non è della famiglia. */
function domandaDelQuesito(quesito: string): Domanda | undefined {
  const testo = quesito.trim();
  const numero = (parola: string) =>
    NUMERI_IN_LETTERE.indexOf(parola as (typeof NUMERI_IN_LETTERE)[number]);
  const fisse: Record<string, [Unita, number]> = {
    "Che giorno sarà domani?": ["GIORNO", 1],
    "Che mese viene dopo?": ["MESE", 1],
    "Che mese c'era prima?": ["MESE", -1],
  };
  let trovata: [Unita, number] | undefined = fisse[testo];
  const avantiGiorni = /^Che giorno sarà fra (\p{L}+) giorni\?$/u.exec(testo);
  const indietroGiorni = /^Che giorno era (\p{L}+) giorni fa\?$/u.exec(testo);
  const avantiMesi = /^Che mese sarà fra (\p{L}+) mesi\?$/u.exec(testo);
  // Nelle forme con il numero in lettere servono almeno due passi: "fra uno giorni" non è italiano.
  const passi = (parola: string) =>
    numero(parola) >= 2 ? numero(parola) : Number.NaN;
  if (avantiGiorni) trovata = ["GIORNO", passi(avantiGiorni[1])];
  if (indietroGiorni) trovata = ["GIORNO", -passi(indietroGiorni[1])];
  if (avantiMesi) trovata = ["MESE", passi(avantiMesi[1])];
  if (!trovata || Number.isNaN(trovata[1])) return undefined;
  return {
    unita: trovata[0],
    spostamento: trovata[1],
    difficolta: difficoltaDi(trovata[0], trovata[1]),
  };
}

/** Domanda adatta al livello. */
function domandaPerLivello(casuale: Casuale, livello: Livello): Domanda {
  const crea = (unita: Unita, spostamento: number): Domanda => ({
    unita,
    spostamento,
    difficolta: difficoltaDi(unita, spostamento),
  });
  const testa = casuale.numero() < 0.5;
  switch (livello) {
    case 1:
      return crea("GIORNO", 1);
    case 2:
      return crea("MESE", testa ? 1 : -1);
    case 3:
      return crea("GIORNO", casuale.intero(2, 4));
    case 4:
      return testa ? crea("GIORNO", -casuale.intero(2, 3)) : crea("MESE", 2);
    case 5:
      // Niente 7 giorni (si torna al giorno di partenza, nominato nell'aiuto) né 8 (si arriva al
      // giorno dopo la partenza, nominato nel secondo aiuto): V4 li scarterebbe sempre.
      return testa
        ? crea("GIORNO", casuale.scegli([5, 6, 9, 10]))
        : crea("MESE", casuale.intero(3, 4));
  }
}

function elenco(unita: Unita): readonly string[] {
  return unita === "GIORNO" ? GIORNI : MESI;
}

function sposta(unita: Unita, indice: number, passi: number): number {
  const n = elenco(unita).length;
  return (((indice + passi) % n) + n) % n;
}

/** Vicini della risposta (±1, ±2) e il punto di partenza: errori tipici del conteggio. */
function opzioniCalendario(
  casuale: Casuale,
  unita: Unita,
  partenza: number,
  risposta: number,
  quante: number,
): string[] {
  const nomi = elenco(unita);
  const candidati = [
    sposta(unita, risposta, 1),
    sposta(unita, risposta, -1),
    partenza,
    sposta(unita, risposta, 2),
    sposta(unita, risposta, -2),
  ];
  const distrattori = [...new Set(candidati.filter((i) => i !== risposta))];
  const scelti = casuale.campiona(distrattori, quante - 1);
  return casuale
    .mescola([risposta, ...scelti])
    .map((i) => maiuscolaIniziale(nomi[i]));
}

/** Secondo aiuto: il primo passo del conteggio, o un'opzione da scartare se basta un passo solo. */
function primoPasso(
  unita: Unita,
  partenza: number,
  domanda: Domanda,
  opzioni: readonly string[],
  risposta: string,
): string {
  const nomi = elenco(unita);
  const verso = Math.sign(domanda.spostamento);
  if (Math.abs(domanda.spostamento) === 1) {
    const scartata =
      opzioni.find((opzione) => normalizza(opzione) !== normalizza(risposta)) ??
      "";
    return `La risposta non è ${scartata}.`;
  }
  const passo = nomi[sposta(unita, partenza, verso)];
  if (unita === "GIORNO") {
    return verso > 0
      ? `Il giorno dopo ${nomi[partenza]} è ${passo}.`
      : `Il giorno prima di ${nomi[partenza]} è ${passo}.`;
  }
  return `Dopo ${nomi[partenza]} viene ${passo}.`;
}

function stimoloDi(unita: Unita, partenza: number): string {
  return unita === "GIORNO"
    ? `Oggi è ${GIORNI[partenza]}.`
    : `Questo mese è ${MESI[partenza]}.`;
}

function costruisci(
  casuale: Casuale,
  livello: Livello,
  domanda: Domanda,
  partenza: number,
): EsercizioGenerato {
  const { unita, spostamento } = domanda;
  const indiceRisposta = sposta(unita, partenza, spostamento);
  const risposta = maiuscolaIniziale(elenco(unita)[indiceRisposta]);
  const opzioni = opzioniCalendario(
    casuale,
    unita,
    partenza,
    indiceRisposta,
    opzioniDelLivello(livello),
  );
  return esercizioAttenzione(casuale, {
    tipo: "GIORNI_E_MESI",
    livello,
    quesito: quesitoDi(domanda),
    stimolo: stimoloDi(unita, partenza),
    risposta,
    opzioni,
    aiuti: [
      unita === "GIORNO"
        ? "Conta un giorno alla volta."
        : "Conta un mese alla volta.",
      primoPasso(unita, partenza, domanda, opzioni, risposta),
    ],
  });
}

function genera(casuale: Casuale, livello: Livello): EsercizioGenerato {
  let ultimo: EsercizioGenerato | undefined;
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    const domanda = domandaPerLivello(casuale, livello);
    ultimo = costruisci(
      casuale,
      livello,
      domanda,
      casuale.intero(0, elenco(domanda.unita).length - 1),
    );
    if (esercizioAccettabile(ultimo, risolvi)) return ultimo;
  }
  return ultimoCandidato(ultimo, "GIORNI_E_MESI", livello);
}

/** Giorno o mese di partenza e domanda riletti da stimolo e quesito; errore se incoerenti. */
function leggi(esercizio: EsercizioGenerato): {
  domanda: Domanda;
  partenza: number;
} {
  const domanda = domandaDelQuesito(esercizio.quesito);
  if (!domanda) throw new Error("GIORNI_E_MESI: quesito non riconosciuto");
  const stimolo = (esercizio.stimolo ?? "").trim();
  const trovato = (
    domanda.unita === "GIORNO" ? STIMOLO_GIORNO : STIMOLO_MESE
  ).exec(stimolo);
  const partenza = trovato
    ? elenco(domanda.unita).indexOf(normalizza(trovato[1]))
    : -1;
  if (partenza < 0)
    throw new Error("GIORNI_E_MESI: stimolo non coerente con il quesito");
  return { domanda, partenza };
}

/** Le opzioni uguali al giorno o al mese che si raggiunge contando modulo 7 o 12. */
function risolvi(esercizio: EsercizioGenerato): string[] {
  const { domanda, partenza } = leggi(esercizio);
  const risposta = elenco(domanda.unita)[
    sposta(domanda.unita, partenza, domanda.spostamento)
  ];
  return esercizio.opzioniRisposta.filter(
    (opzione) => normalizza(opzione) === risposta,
  );
}

function stimaDifficolta(esercizio: EsercizioGenerato): number {
  return limitaDifficolta(leggi(esercizio).domanda.difficolta);
}

/** Cambia il giorno o il mese di partenza, con la stessa domanda. */
function muta(
  esercizio: EsercizioGenerato,
  casuale: Casuale,
): EsercizioGenerato {
  const livello = esercizio.livelloDifficolta;
  const { domanda, partenza } = leggi(esercizio);
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    const nuova = casuale.intero(0, elenco(domanda.unita).length - 1);
    if (nuova === partenza) continue;
    const mutato = costruisci(casuale, livello, domanda, nuova);
    if (
      mutato.chiave !== esercizio.chiave &&
      esercizioAccettabile(mutato, risolvi)
    )
      return mutato;
  }
  // Nessuna variante valida a portata: un esercizio nuovo dello stesso tipo e livello.
  return genera(casuale, livello);
}

export const GIORNI_E_MESI = famigliaAttenzione("GIORNI_E_MESI", {
  genera,
  risolvi,
  stimaDifficolta,
  muta,
});
