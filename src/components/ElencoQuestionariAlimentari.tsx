"use client";

import { ElencoQuestionariPaziente } from "@/components/ElencoQuestionariPaziente";
import { InviaQuestionarioButton } from "@/components/InviaQuestionarioButton";

// Elenco dei questionari alimentari del paziente per il nutrizionista (RF_NT_2, RF_NT_3). È un
// componente client perché passa all'elenco comune la funzione che disegna il pulsante di invio.
export function ElencoQuestionariAlimentari({
  pazienteId,
  appenaCreato,
}: {
  pazienteId: string;
  appenaCreato: boolean;
}) {
  const endpointApi = `/api/nutritionist/patients/${encodeURIComponent(pazienteId)}/questionnaires`;
  return (
    <ElencoQuestionariPaziente
      endpointApi={endpointApi}
      percorsoNuovo={`/nutrizionista/pazienti/${encodeURIComponent(pazienteId)}/questionari/nuovo`}
      etichettaCrea="Crea questionario alimentare"
      appenaCreato={appenaCreato}
      percorsoRisposte={(questionarioId) =>
        `/nutrizionista/pazienti/${encodeURIComponent(pazienteId)}/questionari/${encodeURIComponent(questionarioId)}`
      }
      pulsanteInvio={(questionario, destinatari, onInviato) => (
        <InviaQuestionarioButton
          endpointInvio={`${endpointApi}/${encodeURIComponent(questionario.id)}/send`}
          destinatari={destinatari}
          onInviato={onInviato}
        />
      )}
    />
  );
}
