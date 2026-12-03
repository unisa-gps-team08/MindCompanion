import { CreaQuestionarioForm } from "@/components/CreaQuestionarioForm";

// CreaQuestionarioInformativoForm (RF_MD_7, tabella oggetti del RAD): il medico compone il
// questionario informativo del paziente associato. L'API verifica l'associazione prima di salvare.
export function CreaQuestionarioInformativoForm({
  pazienteId,
}: {
  pazienteId: string;
}) {
  const id = encodeURIComponent(pazienteId);
  return (
    <CreaQuestionarioForm
      endpointApi={`/api/doctor/patients/${id}/questionnaires`}
      percorsoElenco={`/medico/pazienti/${id}/questionari`}
    />
  );
}
