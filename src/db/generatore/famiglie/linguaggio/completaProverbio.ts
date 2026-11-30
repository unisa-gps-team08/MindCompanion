import { proverbiConPrefisso } from "../../banche/indici";
import { PROVERBI, type Proverbio } from "../../banche/proverbi";
import { PARAMETRI_LIVELLO } from "../../configurazione";
import { impronta, normalizza } from "../../normalizza";
import { LIVELLI, type Casuale, type EsercizioGenerato, type FamigliaEsercizio, type Livello } from "../../tipi";
import {
  TENTATIVI_FAMIGLIA,
  apertureAiuti,
  esercizioAccettabile,
  familiaritaAmmessa,
  limitaDifficolta,
} from "./comune";

// COMPLETA_PROVERBIO (#88): il paziente sceglie la parola che completa il proverbio.
// I distrattori sono completamenti di altri proverbi; dal livello 2 della stessa forma.

const QUESITO = "Completa il proverbio:";
const PUNTINI = "…";
const LIVELLO_STESSA_FORMA = 2;

function prefissoDi(stimolo: string): string {
  return stimolo.replace(/\s*…\s*$/u, "");
}

function proverbioDi(esercizio: EsercizioGenerato): Proverbio | undefined {
  const corretta = normalizza(esercizio.rispostaCorretta);
  return proverbiConPrefisso(prefissoDi(esercizio.stimolo ?? "")).find(
    (proverbio) => normalizza(proverbio.completamento) === corretta,
  );
}

/** Completamenti di altri proverbi, distinti e diversi dalla risposta. */
function completamentiAltrui(proverbio: Proverbio, stessaForma: boolean): string[] {
  const risposta = normalizza(proverbio.completamento);
  const visti = new Set<string>([risposta]);
  const risultato: string[] = [];
  for (const altro of PROVERBI) {
    const testo = normalizza(altro.completamento);
    if (visti.has(testo) || (stessaForma && altro.parteDelDiscorso !== proverbio.parteDelDiscorso)) continue;
    visti.add(testo);
    risultato.push(altro.completamento);
  }
  return risultato;
}

function costruisci(casuale: Casuale, livello: Livello, proverbio: Proverbio, opzioni: readonly string[]): EsercizioGenerato {
  const [primaApertura, secondaApertura] = apertureAiuti(casuale);
  const stimolo = `${proverbio.prefisso} ${PUNTINI}`;
  return {
    area: "LINGUAGGIO",
    tipo: "COMPLETA_PROVERBIO",
    livelloDifficolta: livello,
    quesito: QUESITO,
    stimolo,
    opzioniRisposta: opzioni,
    rispostaCorretta: proverbio.completamento,
    aiuti: [`${primaApertura} Prova a dirlo ad alta voce.`, `${secondaApertura} ${proverbio.indizio}`],
    chiave: impronta("COMPLETA_PROVERBIO", stimolo, ...opzioni.map(normalizza).sort()),
  };
}

function genera(casuale: Casuale, livello: Livello): EsercizioGenerato {
  const { minima, massima } = familiaritaAmmessa(livello);
  const servono = PARAMETRI_LIVELLO[livello].opzioni - 1;
  const candidati = PROVERBI.filter((proverbio) => proverbio.familiarita >= minima && proverbio.familiarita <= massima);
  let ultimo: EsercizioGenerato | undefined;
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA && candidati.length > 0; tentativo++) {
    const proverbio = casuale.scegli(candidati);
    const stessaForma = completamentiAltrui(proverbio, livello >= LIVELLO_STESSA_FORMA);
    const altri = stessaForma.length >= servono ? stessaForma : completamentiAltrui(proverbio, false);
    const distrattori = casuale.campiona(altri, servono);
    ultimo = costruisci(casuale, livello, proverbio, casuale.mescola([proverbio.completamento, ...distrattori]));
    if (esercizioAccettabile(ultimo, risolvi)) return ultimo;
  }
  if (!ultimo) throw new Error(`COMPLETA_PROVERBIO: banca insufficiente per il livello ${livello}`);
  return ultimo;
}

/**
 * Le opzioni che, unite al prefisso, formano un proverbio della banca (uno qualsiasi).
 * Un prefisso che non è nella banca rende l'esercizio non verificabile.
 */
function risolvi(esercizio: EsercizioGenerato): string[] {
  const proverbi = proverbiConPrefisso(prefissoDi(esercizio.stimolo ?? ""));
  if (proverbi.length === 0) throw new Error(`Proverbio fuori dalla banca: ${esercizio.stimolo ?? ""}`);
  const completamenti = new Set(proverbi.map((proverbio) => normalizza(proverbio.completamento)));
  return esercizio.opzioniRisposta.filter((opzione) => completamenti.has(normalizza(opzione)));
}

/** 1 + 1,75·(familiarità − 1) + 0,75·(opzioni − 3) + 0,5·[distrattori della stessa forma della risposta]. */
function stimaDifficolta(esercizio: EsercizioGenerato): number {
  const proverbio = proverbioDi(esercizio);
  if (!proverbio) return 3;
  const distrattori = esercizio.opzioniRisposta.filter(
    (opzione) => normalizza(opzione) !== normalizza(proverbio.completamento),
  );
  const stessaForma = distrattori.every((opzione) =>
    PROVERBI.some(
      (altro) =>
        normalizza(altro.completamento) === normalizza(opzione) && altro.parteDelDiscorso === proverbio.parteDelDiscorso,
    ),
  );
  return limitaDifficolta(
    1 + 1.75 * (proverbio.familiarita - 1) + 0.75 * (esercizio.opzioniRisposta.length - 3) + 0.5 * Number(stessaForma),
  );
}

/** Sostituisce un distrattore con il completamento di un altro proverbio. */
function muta(esercizio: EsercizioGenerato, casuale: Casuale): EsercizioGenerato {
  const livello = esercizio.livelloDifficolta;
  const proverbio = proverbioDi(esercizio);
  if (proverbio) {
    const opzioni = esercizio.opzioniRisposta;
    const presenti = new Set(opzioni.map(normalizza));
    const sostituibili = opzioni.filter((opzione) => normalizza(opzione) !== normalizza(proverbio.completamento));
    const nuove = completamentiAltrui(proverbio, livello >= LIVELLO_STESSA_FORMA).filter(
      (completamento) => !presenti.has(normalizza(completamento)),
    );
    for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA && sostituibili.length > 0 && nuove.length > 0; tentativo++) {
      const sostituita = casuale.scegli(sostituibili);
      const nuova = casuale.scegli(nuove);
      const mutato = costruisci(
        casuale,
        livello,
        proverbio,
        opzioni.map((opzione) => (opzione === sostituita ? nuova : opzione)),
      );
      if (mutato.chiave !== esercizio.chiave && esercizioAccettabile(mutato, risolvi)) return mutato;
    }
  }
  // Nessuna variante univoca a portata: un esercizio nuovo dello stesso tipo e livello.
  return genera(casuale, livello);
}

export const COMPLETA_PROVERBIO: FamigliaEsercizio = {
  tipo: "COMPLETA_PROVERBIO",
  area: "LINGUAGGIO",
  livelliSupportati: LIVELLI,
  genera,
  risolvi,
  stimaDifficolta,
  muta,
};
