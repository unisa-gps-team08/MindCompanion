import { creaRisposteQuestionarioGET } from "@/app/api/_condiviso/questionari";

// VisualizzaRisposteQuestionarioControl (RF_NT_2): solo il nutrizionista associato al paziente
// legge le risposte definitive di un questionario alimentare completato.
export const GET = creaRisposteQuestionarioGET({
  ruolo: "NUTRIZIONISTA",
  campo: "nutrizionista",
  tipo: "QUESTIONARIO_ALIMENTARE",
});
