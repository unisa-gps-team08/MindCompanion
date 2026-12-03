import { Suspense } from "react";
import { AndamentoPazienteMedico } from "@/components/AndamentoPazienteMedico";
import { AndamentoSkeleton } from "@/components/StatiAndamentoPaziente";

type ParametriPagina = {
  params: Promise<{ id: string }>;
};

async function ContenutoAndamentoMedico({ params }: ParametriPagina) {
  const { id } = await params;
  return <AndamentoPazienteMedico pazienteId={id} />;
}

// AndamentoPazientePage lato medico (RF_MD_2, RF_MD_4, UI_MD_1, UC_MD_1 passi 5–7):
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
