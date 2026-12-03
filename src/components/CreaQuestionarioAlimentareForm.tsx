import { CreaQuestionarioForm } from "@/components/CreaQuestionarioForm";

// CreaQuestionarioAlimentareForm (RF_NT_3, tabella oggetti del RAD): il nutrizionista compone il
// questionario alimentare del paziente associato. L'API verifica l'associazione prima di salvare.
export function CreaQuestionarioAlimentareForm({
  pazienteId,
}: {
  pazienteId: string;
}) {
  const id = encodeURIComponent(pazienteId);
  return (
    <CreaQuestionarioForm
      endpointApi={`/api/nutritionist/patients/${id}/questionnaires`}
      percorsoElenco={`/nutrizionista/pazienti/${id}/questionari`}
    />
  );
}
