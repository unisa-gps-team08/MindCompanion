"use client";

import { ElencoQuestionariPaziente } from "@/components/ElencoQuestionariPaziente";
import { InviaQuestionarioInformativoButton } from "@/components/InviaQuestionarioInformativoButton";

// Elenco dei questionari informativi del paziente per il medico (RF_MD_7, RF_MD_8, RF_MD_9). È un
// componente client perché passa all'elenco comune la funzione che disegna il pulsante di invio.
export function ElencoQuestionariInformativi({
  pazienteId,
  appenaCreato,
}: {
  pazienteId: string;
  appenaCreato: boolean;
}) {
  const id = encodeURIComponent(pazienteId);
  return (
    <ElencoQuestionariPaziente
      endpointApi={`/api/doctor/patients/${id}/questionnaires`}
      percorsoNuovo={`/medico/pazienti/${id}/questionari/nuovo`}
      etichettaCrea="Crea questionario informativo"
      appenaCreato={appenaCreato}
      percorsoRisposte={(questionarioId) =>
        `/medico/pazienti/${id}/questionari/${encodeURIComponent(questionarioId)}`
      }
      pulsanteInvio={(questionario, destinatari, onInviato) => (
        <InviaQuestionarioInformativoButton
          pazienteId={pazienteId}
          questionarioId={questionario.id}
          destinatari={destinatari}
          onInviato={onInviato}
        />
      )}
    />
  );
}
