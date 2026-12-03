"use client";

import { InviaQuestionarioButton } from "@/components/InviaQuestionarioButton";
import type { DestinatarioQuestionario } from "@/lib/questionario";

type InviaQuestionarioInformativoButtonProps = {
  pazienteId: string;
  questionarioId: string;
  destinatari: readonly DestinatarioQuestionario[];
  onInviato: () => void;
};

// InviaQuestionarioInformativoButton (RF_MD_9, tabella oggetti del RAD): invio del questionario
// informativo al tutore scelto o, se il paziente non ha tutori, al paziente.
export function InviaQuestionarioInformativoButton({
  pazienteId,
  questionarioId,
  destinatari,
  onInviato,
}: InviaQuestionarioInformativoButtonProps) {
  const endpoint = `/api/doctor/patients/${encodeURIComponent(pazienteId)}/questionnaires/${encodeURIComponent(questionarioId)}/send`;
  return (
    <InviaQuestionarioButton
      endpointInvio={endpoint}
      destinatari={destinatari}
      onInviato={onInviato}
    />
  );
}
