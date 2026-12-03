import type { DomandaQuestionario } from "@/lib/questionario";

// Validazione della struttura del questionario, usata dal form e, di nuovo, dalla route.
// La condividono il questionario informativo (RF_MD_7) e quello alimentare (RF_NT_3).

export const MAX_DOMANDE = 50;
export const MAX_LUNGHEZZA_DOMANDA = 500;
export const MIN_OPZIONI = 2;
export const MAX_OPZIONI = 10;
export const MAX_LUNGHEZZA_OPZIONE = 200;

export const TIPI_RISPOSTA = ["LIBERA", "SCELTA_MULTIPLA"] as const;
export type TipoRisposta = (typeof TIPI_RISPOSTA)[number];

/**
 * Errori per campo. Chiavi: "domande" per l'intero questionario, "domande.N.testo",
 * "domande.N.tipoRisposta", "domande.N.opzioni" e "domande.N.opzioni.M" per la singola voce.
 */
export type ErroriQuestionario = Record<string, string>;

export type EsitoValidazioneQuestionario =
  | { valido: true; valori: { domande: DomandaQuestionario[] } }
  | { valido: false; errori: ErroriQuestionario };

function isOggetto(valore: unknown): valore is Record<string, unknown> {
  return (
    typeof valore === "object" && valore !== null && !Array.isArray(valore)
  );
}

function validaTesto(
  valore: unknown,
  chiave: string,
  errori: ErroriQuestionario,
): string {
  const testo = typeof valore === "string" ? valore.trim() : "";
  if (testo === "") errori[chiave] = "Scrivi il testo della domanda.";
  else if (testo.length > MAX_LUNGHEZZA_DOMANDA)
    errori[chiave] = `Scrivi al massimo ${MAX_LUNGHEZZA_DOMANDA} caratteri.`;
  return testo;
}

function validaOpzioni(
  valore: unknown,
  chiave: string,
  errori: ErroriQuestionario,
): string[] {
  const voci = Array.isArray(valore) ? valore : [];
  if (voci.length < MIN_OPZIONI) {
    errori[chiave] =
      `Una domanda a scelta multipla ha almeno ${MIN_OPZIONI} opzioni.`;
  } else if (voci.length > MAX_OPZIONI) {
    errori[chiave] = `Una domanda ha al massimo ${MAX_OPZIONI} opzioni.`;
  }
  const viste = new Set<string>();
  return voci.map((voce, indice) => {
    const testo = typeof voce === "string" ? voce.trim() : "";
    const chiaveVoce = `${chiave}.${indice}`;
    if (testo === "") errori[chiaveVoce] = "Scrivi il testo dell'opzione.";
    else if (testo.length > MAX_LUNGHEZZA_OPZIONE)
      errori[chiaveVoce] =
        `Scrivi al massimo ${MAX_LUNGHEZZA_OPZIONE} caratteri.`;
    else if (viste.has(testo.toLocaleLowerCase("it")))
      errori[chiaveVoce] = "Questa opzione è già presente.";
    viste.add(testo.toLocaleLowerCase("it"));
    return testo;
  });
}

function validaDomanda(
  dati: unknown,
  indice: number,
  errori: ErroriQuestionario,
): DomandaQuestionario {
  const prefisso = `domande.${indice}`;
  const domanda = isOggetto(dati) ? dati : {};
  const testo = validaTesto(domanda.testo, `${prefisso}.testo`, errori);
  const obbligatoria = domanda.obbligatoria === true;
  const tipoRisposta = domanda.tipoRisposta;

  if (tipoRisposta === "SCELTA_MULTIPLA") {
    return {
      testo,
      obbligatoria,
      opzioni: validaOpzioni(domanda.opzioni, `${prefisso}.opzioni`, errori),
    };
  }
  if (tipoRisposta !== "LIBERA") {
    errori[`${prefisso}.tipoRisposta`] = "Scegli il tipo di risposta.";
  } else if (Array.isArray(domanda.opzioni) && domanda.opzioni.length > 0) {
    errori[`${prefisso}.opzioni`] =
      "Le opzioni valgono solo per le domande a scelta multipla.";
  }
  return { testo, obbligatoria };
}

/**
 * Controlla le domande di un nuovo questionario: almeno una, testo non vuoto, tipo di risposta
 * indicato e, per la scelta multipla, da 2 a 10 opzioni non vuote e distinte.
 */
export function validaQuestionario(
  dati: unknown,
): EsitoValidazioneQuestionario {
  const errori: ErroriQuestionario = {};
  const elenco =
    isOggetto(dati) && Array.isArray(dati.domande) ? dati.domande : [];

  if (elenco.length === 0) errori.domande = "Aggiungi almeno una domanda.";
  else if (elenco.length > MAX_DOMANDE)
    errori.domande = `Un questionario ha al massimo ${MAX_DOMANDE} domande.`;

  const domande = elenco
    .slice(0, MAX_DOMANDE)
    .map((domanda, indice) => validaDomanda(domanda, indice, errori));
  return Object.keys(errori).length > 0
    ? { valido: false, errori }
    : { valido: true, valori: { domande } };
}
