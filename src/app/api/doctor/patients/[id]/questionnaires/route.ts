import {
  creaElencoQuestionariGET,
  creaQuestionarioPOST,
} from "@/app/api/_condiviso/questionari";

// CreaQuestionarioInformativoControl (RF_MD_7): solo il medico associato al paziente crea il
// questionario informativo e ne vede l'elenco con stato e date, senza le risposte.
const CONFIGURAZIONE = {
  ruolo: "MEDICO",
  campo: "medico",
  tipo: "QUESTIONARIO_INFORMATIVO",
} as const;

export const GET = creaElencoQuestionariGET(CONFIGURAZIONE);
export const POST = creaQuestionarioPOST(CONFIGURAZIONE);
