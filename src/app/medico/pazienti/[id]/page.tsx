import { Suspense } from "react";
import { RiepilogoQuestionariInformativi } from "@/components/RiepilogoQuestionariInformativi";
import { SchedaPazienteAssociatoPage } from "@/components/SchedaPazienteAssociatoPage";

type ParametriPagina = { params: Promise<{ id: string }> };

// L'id del paziente è noto solo a runtime: il riquadro si legge dentro Suspense.
async function QuestionariDelPaziente({ params }: ParametriPagina) {
  const { id } = await params;
  return <RiepilogoQuestionariInformativi pazienteId={id} />;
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
