import { creaRisposteQuestionarioGET } from "@/app/api/_condiviso/questionari";

// VisualizzaRisposteQuestionarioControl (RF_MD_8): solo il medico associato al paziente legge le
// risposte definitive di un questionario informativo completato.
export const GET = creaRisposteQuestionarioGET({
  ruolo: "MEDICO",
  campo: "medico",
  tipo: "QUESTIONARIO_INFORMATIVO",
});
