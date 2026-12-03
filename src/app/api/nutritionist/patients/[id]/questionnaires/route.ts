import {
  creaElencoQuestionariGET,
  creaQuestionarioPOST,
} from "@/app/api/_condiviso/questionari";

// CreaQuestionarioAlimentareControl (RF_NT_3): solo il nutrizionista associato al paziente crea il
// questionario alimentare e ne vede l'elenco con stato e date, senza le risposte.
const CONFIGURAZIONE = {
  ruolo: "NUTRIZIONISTA",
  campo: "nutrizionista",
  tipo: "QUESTIONARIO_ALIMENTARE",
} as const;

export const GET = creaElencoQuestionariGET(CONFIGURAZIONE);
export const POST = creaQuestionarioPOST(CONFIGURAZIONE);
