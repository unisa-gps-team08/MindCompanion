import { Suspense } from "react";
import { RiepilogoQuestionariPaziente } from "@/components/RiepilogoQuestionariPaziente";
import { SchedaPazienteAssociatoPage } from "@/components/SchedaPazienteAssociatoPage";

type ParametriPagina = { params: Promise<{ id: string }> };

// L'id del paziente è noto solo a runtime: il riquadro si legge dentro Suspense.
async function QuestionariDelPaziente({ params }: ParametriPagina) {
  const { id } = await params;
  const pazienteId = encodeURIComponent(id);
  return (
    <RiepilogoQuestionariPaziente
      endpointApi={`/api/doctor/patients/${pazienteId}/questionnaires`}
      percorsoQuestionari={`/medico/pazienti/${pazienteId}/questionari`}
      titolo="Questionari informativi"
      etichettaCrea="Crea questionario informativo"
    />
  );
}

// Scheda anagrafica del paziente associato al medico (RF_MD_3), con il riquadro dei questionari
// informativi (RF_MD_7, RF_MD_9). Andamento e piano di stimolazione li aggiungono i loro requisiti.
export default function SchedaPazienteMedicoPage({ params }: ParametriPagina) {
  return (
    <div className="flex flex-1 flex-col gap-6">
      <SchedaPazienteAssociatoPage
        params={params}
        endpointApiBase="/api/doctor/patients"
        percorsoElenco="/medico"
        percorsoBaseScheda="/medico/pazienti"
        azioni={[]}
      />
      <Suspense fallback={null}>
        <QuestionariDelPaziente params={params} />
      </Suspense>
    </div>
  );
}
