import type { DomandaQuestionario, StatoQuestionario, TipoQuestionario } from "@/lib/questionario";

// Compilazione dei questionari da parte del destinatario (RF_TT_8, RF_TT_5, RF_PZ_4): tipi e
// validazione condivisi da Model, Controller e View (che non può importare da @/db). Le risposte
// sono un elenco di testi nello stesso ordine delle domande; "" indica una domanda senza risposta.

export const MAX_LUNGHEZZA_RISPOSTA = 2000;
export const INTERVALLO_BOZZA_AUTOMATICA_MS = 30_000;
export const MESSAGGIO_GIA_COMPLETATO = "Il questionario è già stato completato.";
export const MESSAGGIO_DATA_NON_VALIDA = "Inserisci una data valida (GG/MM/AAAA).";

// Senza un tipo esplicito nel modello DomandaQuestionario, il controllo di calendario si applica
// solo alle domande che chiedono una data, per evitare falsi positivi sui campi di testo libero.
const REGEX_DOMANDA_DATA = /\bdata\b/i;
const REGEX_DATA_IT = /^(\d{1,2})([/-])(\d{1,2})\2(\d{4})$/;
const REGEX_DATA_ISO = /^(\d{4})-(\d{1,2})-(\d{1,2})$/;

/** Questionario come lo vede chi lo compila: tipo, domande e risposte (bozza o inviate). */
export type QuestionarioDaCompilare = {
  id: string;
  tipo: TipoQuestionario;
  pazienteId: string;
  stato: StatoQuestionario;
  domande: DomandaQuestionario[];
  risposte: string[];
  dataInvio: string | null;
  dataCompletamento: string | null;
};

/** Errori per campo. Chiavi: "risposte" per l'insieme, "risposte.N" per la domanda N. */
export type ErroriRisposte = Record<string, string>;

export type EsitoValidazioneRisposte =
  | { valido: true; risposte: string[] }
  | { valido: false; errori: ErroriRisposte };

/** Risposte vuote, una per domanda: punto di partenza se non esiste ancora una bozza. */
export function risposteVuote(domande: readonly DomandaQuestionario[]): string[] {
  return domande.map(() => "");
}

function isDomandaData(testo: string): boolean {
  return REGEX_DOMANDA_DATA.test(testo);
}

function isDataCalendarioValida(giorno: number, mese: number, anno: number): boolean {
  if (anno < 1 || mese < 1 || mese > 12 || giorno < 1 || giorno > 31) {
    return false;
  }
  // setUTCFullYear evita l'offset automatico +1900 di Date.UTC per gli anni 0-99.
  const data = new Date(0);
  data.setUTCFullYear(anno, mese - 1, giorno);
  return (
    data.getUTCFullYear() === anno &&
    data.getUTCMonth() === mese - 1 &&
    data.getUTCDate() === giorno
  );
}

function isFormatoDataNonValido(risposta: string): boolean {
  const matchIt = REGEX_DATA_IT.exec(risposta);
  if (matchIt) {
    return !isDataCalendarioValida(Number(matchIt[1]), Number(matchIt[3]), Number(matchIt[4]));
  }
  const matchIso = REGEX_DATA_ISO.exec(risposta);
  if (matchIso) {
    return !isDataCalendarioValida(Number(matchIso[3]), Number(matchIso[2]), Number(matchIso[1]));
  }
  return false;
}

// Controlli sul formato, validi anche per la bozza: un elenco di testi lungo quanto le domande,
// scelte multiple ristrette alle opzioni previste e controllo di calendario sulle domande di tipo data.
function leggiRisposte(domande: readonly DomandaQuestionario[], dati: unknown, errori: ErroriRisposte): string[] {
  const elenco = typeof dati === "object" && dati !== null && "risposte" in dati ? dati.risposte : undefined;
  if (!Array.isArray(elenco) || elenco.length !== domande.length || elenco.some((voce) => typeof voce !== "string")) {
    errori.risposte = "Le risposte non corrispondono alle domande del questionario.";
    return risposteVuote(domande);
  }

  return domande.map((domanda, indice) => {
    const risposta = (elenco[indice] as string).trim();
    if (risposta.length > MAX_LUNGHEZZA_RISPOSTA) {
      errori[`risposte.${indice}`] = `Scrivi al massimo ${MAX_LUNGHEZZA_RISPOSTA} caratteri.`;
    } else if (risposta !== "" && domanda.opzioni && !domanda.opzioni.includes(risposta)) {
      errori[`risposte.${indice}`] = "Scegli una delle opzioni indicate.";
    } else if (risposta !== "" && !domanda.opzioni && isDomandaData(domanda.testo) && isFormatoDataNonValido(risposta)) {
      errori[`risposte.${indice}`] = MESSAGGIO_DATA_NON_VALIDA;
    }
    return risposta;
  });
}

/** Controlla il formato di una bozza: i campi obbligatori possono essere ancora vuoti. */
export function validaBozzaRisposte(domande: readonly DomandaQuestionario[], dati: unknown): EsitoValidazioneRisposte {
  const errori: ErroriRisposte = {};
  const risposte = leggiRisposte(domande, dati, errori);
  return Object.keys(errori).length > 0 ? { valido: false, errori } : { valido: true, risposte };
}

/** Controlla le risposte da inviare: formato valido e tutti i campi obbligatori compilati. */
export function validaRisposte(domande: readonly DomandaQuestionario[], dati: unknown): EsitoValidazioneRisposte {
  const errori: ErroriRisposte = {};
  const risposte = leggiRisposte(domande, dati, errori);
  if (!errori.risposte) {
    domande.forEach((domanda, indice) => {
      const chiave = `risposte.${indice}`;
      if (domanda.obbligatoria && risposte[indice] === "" && !errori[chiave]) {
        errori[chiave] = domanda.opzioni ? "Scegli una risposta." : "Questa risposta è obbligatoria.";
      }
    });
  }
  return Object.keys(errori).length > 0 ? { valido: false, errori } : { valido: true, risposte };
}
