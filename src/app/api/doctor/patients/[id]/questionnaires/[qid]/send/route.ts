import { creaInvioQuestionarioPOST } from "@/app/api/_condiviso/questionari";

// InviaQuestionarioInformativoControl (RF_MD_9): il medico associato invia il questionario a un
// tutore associato al paziente o, se non ci sono tutori, al paziente stesso.
export const POST = creaInvioQuestionarioPOST({
  ruolo: "MEDICO",
  campo: "medico",
  tipo: "QUESTIONARIO_INFORMATIVO",
});
