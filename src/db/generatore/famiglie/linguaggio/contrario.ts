import { contrariDi, gruppoDi } from "../../banche/indici";
import { GRUPPI_SINONIMI, type GruppoSinonimi } from "../../banche/sinonimi";
import { PARAMETRI_LIVELLO } from "../../configurazione";
import { impronta, normalizza } from "../../normalizza";
import { LIVELLI, type Casuale, type EsercizioGenerato, type FamigliaEsercizio, type Livello } from "../../tipi";
import {
  TENTATIVI_FAMIGLIA,
  apertureAiuti,
  esercizioAccettabile,
  familiaritaAmmessa,
  limitaDifficolta,
  maiuscolaIniziale,
} from "./comune";

// CONTRARIO (#88): data una parola, il paziente sceglie quella di significato opposto.
// Dal livello 3 un sinonimo dello stimolo è tra i distrattori.

const QUESITO = "Quale parola significa il contrario?";
const LIVELLO_CON_SINONIMO = 3;

/** Familiarità di una coppia: quella della parola meno comune. */
function familiaritaCoppia(gruppo: GruppoSinonimi): number {
  return Math.max(gruppo.familiarita, ...contrariDi(gruppo).map((contrario) => contrario.familiarita));
}

/** Parole che possono fare da distrattore: stessa parte del discorso, né sinonimi né contrari. */
function distrattoriComuni(gruppo: GruppoSinonimi, livello: Livello): string[] {
  const contrari = contrariDi(gruppo);
  return GRUPPI_SINONIMI.filter(
    (altro) =>
      altro !== gruppo &&
      !contrari.includes(altro) &&
      altro.parteDelDiscorso === gruppo.parteDelDiscorso &&
      altro.familiarita <= PARAMETRI_LIVELLO[livello].familiaritaMassima,
  ).flatMap((altro) => altro.parole);
}

/** Esempio per l'aiuto 2: un'altra coppia della banca, della stessa parte del discorso. */
function esempio(casuale: Casuale, gruppo: GruppoSinonimi): [string, string] {
  const altri = GRUPPI_SINONIMI.filter(
    (altro) =>
      altro !== gruppo &&
      !contrariDi(gruppo).includes(altro) &&
      altro.parteDelDiscorso === gruppo.parteDelDiscorso &&
      altro.familiarita === 1 &&
      contrariDi(altro).length > 0,
  );
  const primo = casuale.scegli(altri);
  return [primo.parole[0], casuale.scegli(contrariDi(primo)).parole[0]];
}

function costruisci(
  casuale: Casuale,
  livello: Livello,
  stimolo: string,
  risposta: string,
  opzioni: readonly string[],
): EsercizioGenerato {
  const gruppo = gruppoDi(stimolo);
  const [da, a] = gruppo ? esempio(casuale, gruppo) : ["grande", "piccolo"];
  const [primaApertura, secondaApertura] = apertureAiuti(casuale);
  const testoStimolo = stimolo.toLocaleUpperCase("it");
  const testiOpzioni = opzioni.map(maiuscolaIniziale);
  return {
    area: "LINGUAGGIO",
    tipo: "CONTRARIO",
    livelloDifficolta: livello,
    quesito: QUESITO,
    stimolo: testoStimolo,
    opzioniRisposta: testiOpzioni,
    rispostaCorretta: maiuscolaIniziale(risposta),
    aiuti: [
      `${primaApertura} Cerca la parola che dice l'opposto.`,
      `${secondaApertura} Un esempio: il contrario di «${da}» è «${a}».`,
    ],
    chiave: impronta("CONTRARIO", testoStimolo, ...testiOpzioni.map(normalizza).sort()),
  };
}

function genera(casuale: Casuale, livello: Livello): EsercizioGenerato {
  const { minima, massima } = familiaritaAmmessa(livello);
  const servono = PARAMETRI_LIVELLO[livello].opzioni - 1;
  const conSinonimo = livello >= LIVELLO_CON_SINONIMO;
  const candidati = GRUPPI_SINONIMI.filter((gruppo) => {
    const familiarita = familiaritaCoppia(gruppo);
    return (
      contrariDi(gruppo).length > 0 &&
      familiarita >= minima &&
      familiarita <= massima &&
      (!conSinonimo || gruppo.parole.length >= 2)
    );
  });
  let ultimo: EsercizioGenerato | undefined;
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA && candidati.length > 0; tentativo++) {
    const gruppo = casuale.scegli(candidati);
    const [stimolo, sinonimo] = casuale.campiona(gruppo.parole, conSinonimo ? 2 : 1);
    const risposta = casuale.scegli(casuale.scegli(contrariDi(gruppo)).parole);
    const vicini = conSinonimo ? [sinonimo] : [];
    const altri = distrattoriComuni(gruppo, livello);
    if (altri.length < servono - vicini.length) continue;
    const distrattori = [...vicini, ...casuale.campiona(altri, servono - vicini.length)];
    ultimo = costruisci(casuale, livello, stimolo, risposta, casuale.mescola([risposta, ...distrattori]));
    if (esercizioAccettabile(ultimo, risolvi)) return ultimo;
  }
  if (!ultimo) throw new Error(`CONTRARIO: banca insufficiente per il livello ${livello}`);
  return ultimo;
}

/** Le opzioni che appartengono a un gruppo contrario a quello dello stimolo. */
function risolvi(esercizio: EsercizioGenerato): string[] {
  const gruppo = gruppoDi(esercizio.stimolo ?? "");
  if (!gruppo) throw new Error(`Parola senza contrari nella banca: ${esercizio.stimolo ?? ""}`);
  const contrari = contrariDi(gruppo);
  return esercizio.opzioniRisposta.filter((opzione) => {
    const gruppoOpzione = gruppoDi(opzione);
    if (!gruppoOpzione) throw new Error(`Parola fuori dalla banca: ${opzione}`);
    return contrari.includes(gruppoOpzione);
  });
}

/** 1 + 1,0·(familiarità − 1) + 0,75·(opzioni − 3) + 1,0·[un sinonimo dello stimolo tra i distrattori]. */
function stimaDifficolta(esercizio: EsercizioGenerato): number {
  const stimolo = normalizza(esercizio.stimolo ?? "");
  const gruppo = gruppoDi(stimolo);
  if (!gruppo) return 3;
  const conSinonimo = esercizio.opzioniRisposta.some(
    (opzione) => gruppoDi(opzione) === gruppo && normalizza(opzione) !== stimolo,
  );
  return limitaDifficolta(
    1 + (familiaritaCoppia(gruppo) - 1) + 0.75 * (esercizio.opzioniRisposta.length - 3) + Number(conSinonimo),
  );
}

/** Sostituisce un distrattore con un'altra parola della stessa parte del discorso. */
function muta(esercizio: EsercizioGenerato, casuale: Casuale): EsercizioGenerato {
  const livello = esercizio.livelloDifficolta;
  const stimolo = normalizza(esercizio.stimolo ?? "");
  const gruppo = gruppoDi(stimolo);
  if (gruppo) {
    const opzioni = esercizio.opzioniRisposta.map(normalizza);
    const risposta = normalizza(esercizio.rispostaCorretta);
    // Il sinonimo dello stimolo resta: è ciò che rende difficile l'esercizio dal livello 3.
    const sostituibili = opzioni.filter((opzione) => opzione !== risposta && gruppoDi(opzione) !== gruppo);
    const nuove = distrattoriComuni(gruppo, livello).filter((parola) => !opzioni.includes(normalizza(parola)));
    for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA && sostituibili.length > 0 && nuove.length > 0; tentativo++) {
      const sostituita = casuale.scegli(sostituibili);
      const nuova = casuale.scegli(nuove);
      const mutate = opzioni.map((opzione) => (opzione === sostituita ? nuova : opzione));
      const mutato = costruisci(casuale, livello, stimolo, risposta, mutate);
      if (mutato.chiave !== esercizio.chiave && esercizioAccettabile(mutato, risolvi)) return mutato;
    }
  }
  // Nessuna variante univoca a portata: un esercizio nuovo dello stesso tipo e livello.
  return genera(casuale, livello);
}

export const CONTRARIO: FamigliaEsercizio = {
  tipo: "CONTRARIO",
  area: "LINGUAGGIO",
  livelliSupportati: LIVELLI,
  genera,
  risolvi,
  stimaDifficolta,
  muta,
};
