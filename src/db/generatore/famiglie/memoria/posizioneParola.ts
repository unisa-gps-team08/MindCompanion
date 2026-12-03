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
  ORDINALI,
  elementiDelLivello,
  elementiDi,
  esercizioMemoria,
  famigliaMemoria,
  listaDiParole,
  opzioniDelLivello,
} from "./comune";

// POSIZIONE_PAROLA (#90): il paziente dice quale parola occupava una certa posizione nella lista.
// Le opzioni sono tutte parole della lista: conta l'ordine, non il riconoscimento.

const LIVELLI_POSIZIONE = [3, 4, 5] as const;
const RICONOSCI_QUESITO = /^Quale parola era la (\p{L}+)\?$/u;
const PESO_POSIZIONE_CENTRALE = 0.5;

function quesito(posizione: number): string {
  return `Quale parola era la ${ORDINALI[posizione]}?`;
}

function costruisci(
  casuale: Casuale,
  livello: Livello,
  elementi: readonly string[],
  posizione: number,
  altre: readonly string[],
): EsercizioGenerato {
  return esercizioMemoria(casuale, {
    tipo: "POSIZIONE_PAROLA",
    livello,
    quesito: quesito(posizione),
    elementi,
    risposta: elementi[posizione],
    opzioni: casuale.mescola([elementi[posizione], ...altre]),
    aiuti: [
      "Ripeti la lista contando.",
      posizione === 0
        ? "Era all'inizio della lista."
        : `Era subito dopo «${elementi[posizione - 1]}».`,
    ],
  });
}

function crea(
  casuale: Casuale,
  livello: Livello,
): EsercizioGenerato | undefined {
  const lista = listaDiParole(casuale, livello, elementiDelLivello(livello), 0);
  if (!lista) return undefined;
  const elementi = lista.parole.map((parola) =>
    maiuscolaIniziale(parola.parola),
  );
  const posizione = casuale.intero(0, elementi.length - 1);
  const altre = casuale.campiona(
    elementi.filter((_, i) => i !== posizione),
    opzioniDelLivello(livello) - 1,
  );
  return costruisci(casuale, livello, elementi, posizione, altre);
}

function genera(casuale: Casuale, livello: Livello): EsercizioGenerato {
  let ultimo: EsercizioGenerato | undefined;
  for (let tentativo = 0; tentativo < TENTATIVI_FAMIGLIA; tentativo++) {
    ultimo = crea(casuale, livello) ?? ultimo;
    if (ultimo && esercizioAccettabile(ultimo, risolvi)) return ultimo;
  }
  return ultimoCandidato(ultimo, "POSIZIONE_PAROLA", livello);
}

/** Posizione chiesta, dall'ordinale del quesito con la tabella fissa; errore se non è nella lista. */
function posizioneDelQuesito(
  esercizio: EsercizioGenerato,
  lunghezza: number,
): number {
  const trovato = RICONOSCI_QUESITO.exec(esercizio.quesito.trim());
  const posizione = trovato
    ? ORDINALI.indexOf(normalizza(trovato[1]) as (typeof ORDINALI)[number])
    : -1;
  if (posizione < 0 || posizione >= lunghezza)
    throw new Error("POSIZIONE_PAROLA: quesito non riconosciuto");
  return posizione;
}

/** Le opzioni uguali alla parola nella posizione chiesta. */
function risolvi(esercizio: EsercizioGenerato): string[] {
  const elementi = elementiDi(esercizio);
  const cercata = elementi[posizioneDelQuesito(esercizio, elementi.length)];
  return esercizio.opzioniRisposta.filter(
    (opzione) => normalizza(opzione) === cercata,
  );
}

/** 1 + (elementi − 3) + 0,5 · [posizione né prima né ultima]. */
function stimaDifficolta(esercizio: EsercizioGenerato): number {
  const elementi = elementiDi(esercizio);
  const posizione = posizioneDelQuesito(esercizio, elementi.length);
  const centrale = posizione > 0 && posizione < elementi.length - 1;
  return limitaDifficolta(
    1 + (elementi.length - 3) + PESO_POSIZIONE_CENTRALE * Number(centrale),
  );
}

/** Chiede un'altra posizione, tra quelle la cui parola è già tra le opzioni. */
function muta(
  esercizio: EsercizioGenerato,
  casuale: Casuale,
): EsercizioGenerato {
  const livello = esercizio.livelloDifficolta;
  const elementi = esercizio.memorizzazione?.elementi ?? [];
  const opzioni = esercizio.opzioniRisposta.map(normalizza);
  const attuale = posizioneDelQuesito(esercizio, elementi.length);
  const possibili = elementi.flatMap((elemento, i) =>
    i !== attuale && opzioni.includes(normalizza(elemento)) ? [i] : [],
  );
  for (
    let tentativo = 0;
    tentativo < TENTATIVI_FAMIGLIA && possibili.length > 0;
    tentativo++
  ) {
    const posizione = casuale.scegli(possibili);
    const altre = esercizio.opzioniRisposta.filter(
      (opzione) => normalizza(opzione) !== normalizza(elementi[posizione]),
    );
    const mutato = costruisci(casuale, livello, elementi, posizione, altre);
    if (
      mutato.chiave !== esercizio.chiave &&
      esercizioAccettabile(mutato, risolvi)
    )
      return mutato;
  }
  // Nessuna variante valida a portata: un esercizio nuovo dello stesso tipo e livello.
  return genera(casuale, livello);
}

export const POSIZIONE_PAROLA = famigliaMemoria(
  "POSIZIONE_PAROLA",
  LIVELLI_POSIZIONE,
  {
    genera,
    risolvi,
    stimaDifficolta,
    muta,
  },
);
