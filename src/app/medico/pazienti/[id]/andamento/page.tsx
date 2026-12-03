import { Suspense } from "react";
import { AndamentoPazienteView } from "@/components/AndamentoPazienteView";
import { AndamentoSkeleton } from "@/components/StatiAndamentoPaziente";

type ParametriPagina = {
  params: Promise<{ id: string }>;
};

async function ContenutoAndamentoMedico({ params }: ParametriPagina) {
  const { id } = await params;
  const pazienteId = encodeURIComponent(id);

  return (
    <AndamentoPazienteView
      endpointApi={`/api/doctor/patients/${pazienteId}/progress`}
      percorsoScheda={`/medico/pazienti/${pazienteId}`}
      percorsoElenco="/medico"
    />
  );
}

// AndamentoPazientePage lato medico (RF_MD_2, UI_MD_1, UC_MD_1 passi 5–6):
// il proxy riserva /medico al ruolo MEDICO; l'API verifica l'associazione con il paziente.
export default function AndamentoPazienteMedicoPage({
  params,
}: ParametriPagina) {
  return (
    <Suspense fallback={<AndamentoSkeleton />}>
      <ContenutoAndamentoMedico params={params} />
    </Suspense>
  );
}
