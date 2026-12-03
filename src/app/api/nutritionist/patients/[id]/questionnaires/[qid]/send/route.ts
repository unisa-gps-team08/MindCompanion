import { creaInvioQuestionarioPOST } from "@/app/api/_condiviso/questionari";

// Invio del questionario alimentare (RF_NT_3): il nutrizionista associato lo invia a un tutore
// associato al paziente o, se non ci sono tutori, al paziente stesso.
export const POST = creaInvioQuestionarioPOST({
  ruolo: "NUTRIZIONISTA",
  campo: "nutrizionista",
  tipo: "QUESTIONARIO_ALIMENTARE",
});
