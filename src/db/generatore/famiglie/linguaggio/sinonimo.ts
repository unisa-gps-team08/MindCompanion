import { contrariDi, gruppoDi } from "../../banche/indici";
import { GRUPPI_SINONIMI } from "../../banche/sinonimi";
import { PARAMETRI_LIVELLO } from "../../configurazione";
import { normalizza } from "../../normalizza";
import { type Casuale, type EsercizioGenerato, type Livello } from "../../tipi";
import {
  TENTATIVI_FAMIGLIA,
  apertureAiuti,
  esercizioAccettabile,
  esercizioSuParola,
  famigliaLinguaggio,
  familiaritaAmmessa,
  limitaDifficolta,
  paroleScollegate,
  sostituisciUnaOpzione,
  ultimoCandidato,
} from "./comune";

// SINONIMO (#88): data una parola, il paziente sceglie quella con lo stesso significato.
// Dal livello 4 un contrario dello stimolo è tra i distrattori.

const QUESITO = "Quale parola ha lo stesso significato?";
const LIVELLO_CON_CONTRARIO = 4;

function costruisci(
  casuale: Casuale,
  livello: Livello,
  stimolo: string,
  risposta: string,
  opzioni: readonly string[],
): EsercizioGenerato {
  const gruppo = gruppoDi(stimolo);
  const vicina = casuale.scegli(
    gruppo?.parole.filter(
      (parola) => parola !== stimolo && parola !== risposta,
    ) ?? [stimolo],
  );
  const [primaApertura, secondaApertura] = apertureAiuti(casuale);
  return esercizioSuParola({
    tipo: "SINONIMO",
    livello,
    quesito: QUESITO,
    stimolo,
    risposta,
    opzioni,
    aiuti: [
      `${primaApertura} Prova a usare «${stimolo}» in una frase.`,
      `${secondaApertura} Ha un significato vicino a «${vicina}».`,
    ],
  });
}

function genera(casuale: Casuale, livello: Livello): EsercizioGenerato {
  const { minima, massima } = familiaritaAmmessa(livello);
  const servono = PARAMETRI_LIVELLO[livello].opzioni - 1;
  const conContrario = livello >= LIVELLO_CON_CONTRARIO;
  const candidati = GRUPPI_SINONIMI.filter(
    (gruppo) =>
      gruppo.parole.length >= 3 &&
      gruppo.familiarita >= minima &&
      gruppo.familiarita <= massima &&
      (!conContrario || contrariDi(gruppo).length > 0),
  );
  let ultimo: EsercizioGenerato | undefined;
  for (
    let tentativo = 0;
    tentativo < TENTATIVI_FAMIGLIA && candidati.length > 0;
    tentativo++
  ) {
    const gruppo = casuale.scegli(candidati);
    const [stimolo, risposta] = casuale.campiona(gruppo.parole, 2);
    const contrario = conContrario
      ? [casuale.scegli(casuale.scegli(contrariDi(gruppo)).parole)]
      : [];
    const altri = paroleScollegate(gruppo, livello);
    if (altri.length < servono - contrario.length) continue;
    const distrattori = [
      ...contrario,
      ...casuale.campiona(altri, servono - contrario.length),
    ];
    ultimo = costruisci(
      casuale,
      livello,
      stimolo,
      risposta,
      casuale.mescola([risposta, ...distrattori]),
    );
    if (esercizioAccettabile(ultimo, risolvi)) return ultimo;
  }
  return ultimoCandidato(ultimo, "SINONIMO", livello);
}

/** Le opzioni che stanno nel gruppo di sinonimi dello stimolo. */
function risolvi(esercizio: EsercizioGenerato): string[] {
  const gruppo = gruppoDi(esercizio.stimolo ?? "");
  if (!gruppo)
    throw new Error(
      `Parola senza sinonimi nella banca: ${esercizio.stimolo ?? ""}`,
    );
  return esercizio.opzioniRisposta.filter((opzione) => {
    const gruppoOpzione = gruppoDi(opzione);
    if (!gruppoOpzione) throw new Error(`Parola fuori dalla banca: ${opzione}`);
    return (
      gruppoOpzione === gruppo &&
      normalizza(opzione) !== normalizza(esercizio.stimolo ?? "")
    );
  });
}

/** 1 + 1,5·(familiarità del gruppo − 1) + 0,75·(opzioni − 3) + 1,0·[un contrario tra i distrattori]. */
function stimaDifficolta(esercizio: EsercizioGenerato): number {
  const gruppo = gruppoDi(esercizio.stimolo ?? "");
  if (!gruppo) return 3;
  const contrari = contrariDi(gruppo);
  const conContrario = esercizio.opzioniRisposta.some((opzione) => {
    const gruppoOpzione = gruppoDi(opzione);
    return gruppoOpzione !== undefined && contrari.includes(gruppoOpzione);
  });
  return limitaDifficolta(
    1 +
      1.5 * (gruppo.familiarita - 1) +
      0.75 * (esercizio.opzioniRisposta.length - 3) +
      Number(conContrario),
  );
}

/** Sostituisce un distrattore con un'altra parola della stessa parte del discorso. */
function muta(
  esercizio: EsercizioGenerato,
  casuale: Casuale,
): EsercizioGenerato {
  const livello = esercizio.livelloDifficolta;
  const stimolo = normalizza(esercizio.stimolo ?? "");
  const gruppo = gruppoDi(stimolo);
  if (gruppo) {
    const contrari = contrariDi(gruppo);
    const opzioni = esercizio.opzioniRisposta.map(normalizza);
    const risposta = normalizza(esercizio.rispostaCorretta);
    // Il contrario resta: è ciò che rende difficile l'esercizio ai livelli alti.
    const sostituibili = opzioni.filter((opzione) => {
      const gruppoOpzione = gruppoDi(opzione);
      return (
        opzione !== risposta &&
        (gruppoOpzione === undefined || !contrari.includes(gruppoOpzione))
      );
    });
    const mutato = sostituisciUnaOpzione(
      esercizio,
      casuale,
      { opzioni, sostituibili, candidate: paroleScollegate(gruppo, livello) },
      (nuove) => costruisci(casuale, livello, stimolo, risposta, nuove),
      risolvi,
    );
    if (mutato) return mutato;
  }
  // Nessuna variante univoca a portata: un esercizio nuovo dello stesso tipo e livello.
  return genera(casuale, livello);
}

export const SINONIMO = famigliaLinguaggio("SINONIMO", {
  genera,
  risolvi,
  stimaDifficolta,
  muta,
});
