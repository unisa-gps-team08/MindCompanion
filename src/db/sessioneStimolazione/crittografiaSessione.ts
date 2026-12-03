import { cifra, decifra, isCifrato } from "@/db/crittografia";

export const LIVELLI_AIUTO = [0, 1, 2] as const;
export type LivelloAiuto = (typeof LIVELLI_AIUTO)[number];

/** Risposta fornita dal paziente a un esercizio della sessione (SDD 4.2, RF_PZ_1, RF_PZ_6). */
export type RispostaEsercizio = {
  rispostaData: string;
  corretta: boolean;
  livelloAiuto: LivelloAiuto;
  confermata: boolean;
  dataOra: Date;
};

/** Ingresso per creare o salvare una `RispostaEsercizio`; `dataOra` assume il timestamp corrente se omesso. */
export type RispostaEsercizioInput = {
  rispostaData: string;
  corretta: boolean;
  livelloAiuto: LivelloAiuto;
  confermata: boolean;
  dataOra?: Date | string;
};

export function isLivelloAiutoValido(valore: unknown): valore is LivelloAiuto {
  return valore === 0 || valore === 1 || valore === 2;
}

function isRecord(valore: unknown): valore is Record<string, unknown> {
  return typeof valore === "object" && valore !== null;
}

function validaDataOra(valore: unknown): Date {
  if (valore === undefined) return new Date();
  if (!(valore instanceof Date) && typeof valore !== "string") {
    throw new Error("La data e ora della risposta non è valida.");
  }
  const data =
    valore instanceof Date ? new Date(valore.getTime()) : new Date(valore);
  if (Number.isNaN(data.getTime())) {
    throw new Error("La data e ora della risposta non è valida.");
  }
  return data;
}

/** Valida e normalizza una `RispostaEsercizio` in ingresso prima della cifratura o elaborazione. */
export function normalizzaRispostaInput(
  input: RispostaEsercizioInput,
): RispostaEsercizio {
  if (typeof input.rispostaData !== "string") {
    throw new Error("Il campo rispostaData deve essere una stringa.");
  }
  if (typeof input.corretta !== "boolean") {
    throw new Error("Il campo corretta deve essere booleano.");
  }
  if (!isLivelloAiutoValido(input.livelloAiuto)) {
    throw new Error("Il livelloAiuto deve essere compreso tra 0 e 2.");
  }
  if (typeof input.confermata !== "boolean") {
    throw new Error("Il campo confermata deve essere booleano.");
  }
  return {
    rispostaData: input.rispostaData,
    corretta: input.corretta,
    livelloAiuto: input.livelloAiuto,
    confermata: input.confermata,
    dataOra: validaDataOra(input.dataOra),
  };
}

function parseOggettoRisposta(valore: unknown): RispostaEsercizio {
  if (!isRecord(valore)) {
    throw new Error("Formato risposta esercizio non valido.");
  }
  const dataOraRaw = valore.dataOra;
  if (!(dataOraRaw instanceof Date) && typeof dataOraRaw !== "string") {
    throw new Error("La risposta salvata non contiene una dataOra valida.");
  }
  return normalizzaRispostaInput({
    rispostaData: valore.rispostaData as string,
    corretta: valore.corretta as boolean,
    livelloAiuto: valore.livelloAiuto as LivelloAiuto,
    confermata: valore.confermata as boolean,
    dataOra: dataOraRaw,
  });
}

/** Setter Mongoose per `punteggio`: cifra con AES-256 il numero (0..100), lasciando null inalterato. */
export function cifraPunteggio(valore: unknown): string | null | undefined {
  if (valore == null) return valore as null | undefined;
  if (typeof valore === "string") {
    if (isCifrato(valore)) return valore;
    if (valore.trim() === "") {
      throw new Error("Punteggio di sessione non valido.");
    }
  }
  const numero = typeof valore === "number" ? valore : Number(valore);
  if (!Number.isFinite(numero) || numero < 0 || numero > 100) {
    throw new Error(
      "Punteggio di sessione non valido: deve essere compreso tra 0 e 100.",
    );
  }
  return cifra(String(numero));
}

/** Getter Mongoose per `punteggio`: decifra con AES-256 e restituisce il numero oppure null. */
export function decifraPunteggio(valore: unknown): number | null {
  if (valore == null) return null;
  if (typeof valore === "number") {
    if (!Number.isFinite(valore) || valore < 0 || valore > 100) {
      throw new Error("Punteggio di sessione non valido.");
    }
    return valore;
  }
  if (typeof valore !== "string") {
    throw new Error("Formato punteggio cifrato non valido.");
  }
  const numero = Number(decifra(valore));
  if (!Number.isFinite(numero) || numero < 0 || numero > 100) {
    throw new Error("Punteggio decifrato non valido.");
  }
  return numero;
}

/** Cifra una singola `RispostaEsercizio` serializzata in JSON; idempotente se già cifrata. */
export function cifraRispostaEsercizio(valore: unknown): string {
  if (typeof valore === "string" && isCifrato(valore)) return valore;
  const risposta = parseOggettoRisposta(valore);
  return cifra(
    JSON.stringify({
      rispostaData: risposta.rispostaData,
      corretta: risposta.corretta,
      livelloAiuto: risposta.livelloAiuto,
      confermata: risposta.confermata,
      dataOra: risposta.dataOra.toISOString(),
    }),
  );
}

/** Decifra una singola stringa cifrata in `RispostaEsercizio` con `dataOra: Date`. */
export function decifraRispostaEsercizio(valore: unknown): RispostaEsercizio {
  if (isRecord(valore) && valore.dataOra instanceof Date) {
    return parseOggettoRisposta(valore);
  }
  if (typeof valore !== "string") {
    throw new Error("Formato risposta cifrata non valido.");
  }
  const analizzato: unknown = JSON.parse(decifra(valore));
  return parseOggettoRisposta(analizzato);
}

/** Setter Mongoose per `esercizi.risposte`: cifra ogni risposta in stringa AES-256. */
export function cifraListaRisposte(
  valori: unknown,
): string[] | null | undefined {
  if (valori == null) return valori as null | undefined;
  if (!Array.isArray(valori)) {
    throw new Error("Elenco risposte non valido.");
  }
  return valori.map(cifraRispostaEsercizio);
}

/** Getter Mongoose per `esercizi.risposte`: decifra ogni stringa cifrata in `RispostaEsercizio`. */
export function decifraListaRisposte(valori: unknown): RispostaEsercizio[] {
  if (valori == null) return [];
  if (Array.isArray(valori)) {
    return valori.map(decifraRispostaEsercizio);
  }
  if (typeof valori === "object" && Symbol.iterator in valori) {
    return Array.from(valori as Iterable<unknown>, decifraRispostaEsercizio);
  }
  throw new Error("Elenco risposte cifrate non valido.");
}
