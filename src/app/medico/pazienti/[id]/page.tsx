import { Suspense } from "react";
import type { AzioneSchedaPaziente } from "@/components/DettaglioAnagraficoPaziente";
import { RiepilogoPianoStimolazione } from "@/components/RiepilogoPianoStimolazione";
import { RiepilogoQuestionariPaziente } from "@/components/RiepilogoQuestionariPaziente";
import { SchedaPazienteAssociatoPage } from "@/components/SchedaPazienteAssociatoPage";

type ParametriPagina = { params: Promise<{ id: string }> };

// VisualizzaAndamentoPazienteButton (RF_MD_2, UC_MD_1 passo 5).
const AZIONE_ANDAMENTO: AzioneSchedaPaziente = {
  titolo: "Andamento paziente",
  descrizione:
    "Consulta i punteggi, il numero e la frequenza delle sessioni svolte e il livello di difficoltà.",
  etichettaPulsante: "Visualizza andamento paziente",
  percorsoRelativo: "andamento",
  icona: "andamento",
};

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
      consultaRisposte
    />
  );
}

// Scheda anagrafica del paziente associato al medico (RF_MD_3), con il collegamento all'andamento
// (RF_MD_2) e i riquadri del piano di stimolazione (RF_MD_1) e dei questionari informativi (RF_MD_7,
// RF_MD_9), da cui si consulta l'ultimo questionario compilato (RF_MD_8, UC_MD_2 passo 4).
export default function SchedaPazienteMedicoPage({ params }: ParametriPagina) {
  return (
    <div className="flex flex-1 flex-col gap-6">
      <SchedaPazienteAssociatoPage
        params={params}
        endpointApiBase="/api/doctor/patients"
        percorsoElenco="/medico"
        percorsoBaseScheda="/medico/pazienti"
        azioni={[AZIONE_ANDAMENTO]}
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
