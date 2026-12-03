import { Suspense } from "react";
import { RiepilogoPianoStimolazione } from "@/components/RiepilogoPianoStimolazione";
import { RiepilogoQuestionariPaziente } from "@/components/RiepilogoQuestionariPaziente";
import { SchedaPazienteAssociatoPage } from "@/components/SchedaPazienteAssociatoPage";

type ParametriPagina = { params: Promise<{ id: string }> };

// L'id del paziente è noto solo a runtime: piano e questionari si leggono dentro Suspense.
async function PianoDelPaziente({ params }: ParametriPagina) {
  const { id } = await params;
  return <RiepilogoPianoStimolazione pazienteId={id} />;
}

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

// Scheda anagrafica del paziente associato al medico (RF_MD_3), con il riquadro del piano di
// stimolazione (RF_MD_1) e dei questionari informativi (RF_MD_7, RF_MD_9).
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
        <PianoDelPaziente params={params} />
      </Suspense>
      <Suspense fallback={null}>
        <QuestionariDelPaziente params={params} />
      </Suspense>
    </div>
  );
}
