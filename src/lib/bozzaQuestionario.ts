import {
  MAX_OPZIONI,
  MIN_OPZIONI,
  type TipoRisposta,
} from "@/lib/validazioneQuestionario";

// Stato del form di creazione del questionario. Le chiavi numeriche servono a React per
// riconoscere domande e opzioni quando se ne rimuove una in mezzo.

export type BozzaOpzione = { chiave: number; testo: string };

export type BozzaDomanda = {
  chiave: number;
  testo: string;
  obbligatoria: boolean;
  tipoRisposta: TipoRisposta;
  opzioni: BozzaOpzione[];
};

let prossimaChiave = 0;
const nuovaChiave = () => ++prossimaChiave;

/** Domanda vuota a risposta libera, obbligatoria come caso più frequente. */
export function creaDomandaVuota(): BozzaDomanda {
  return {
    chiave: nuovaChiave(),
    testo: "",
    obbligatoria: true,
    tipoRisposta: "LIBERA",
    opzioni: [],
  };
}

export function creaOpzioneVuota(): BozzaOpzione {
  return { chiave: nuovaChiave(), testo: "" };
}

/** Passando alla scelta multipla si preparano le opzioni minime da compilare. */
export function cambiaTipoRisposta(
  domanda: BozzaDomanda,
  tipoRisposta: TipoRisposta,
): BozzaDomanda {
  if (tipoRisposta === "LIBERA")
    return { ...domanda, tipoRisposta, opzioni: [] };
  const mancanti = Math.max(0, MIN_OPZIONI - domanda.opzioni.length);
  return {
    ...domanda,
    tipoRisposta,
    opzioni: [
      ...domanda.opzioni,
      ...Array.from({ length: mancanti }, creaOpzioneVuota),
    ],
  };
}

export function puoAggiungereOpzione(domanda: BozzaDomanda): boolean {
  return domanda.opzioni.length < MAX_OPZIONI;
}

/** Corpo della richiesta di creazione, nello stesso ordine delle domande del form. */
export function bozzaInRichiesta(domande: readonly BozzaDomanda[]) {
  return {
    domande: domande.map(({ testo, obbligatoria, tipoRisposta, opzioni }) => ({
      testo,
      obbligatoria,
      tipoRisposta,
      ...(tipoRisposta === "SCELTA_MULTIPLA"
        ? { opzioni: opzioni.map((opzione) => opzione.testo) }
        : {}),
    })),
  };
}
