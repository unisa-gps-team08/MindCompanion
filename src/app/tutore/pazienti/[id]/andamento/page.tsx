import { Suspense } from "react";
import { AndamentoPazienteView } from "@/components/AndamentoPazienteView";
import { AndamentoSkeleton } from "@/components/StatiAndamentoPaziente";

type ParametriPagina = { params: Promise<{ id: string }> };

async function ContenutoAndamentoTutore({ params }: ParametriPagina) {
  const { id } = await params;
  const idCodificato = encodeURIComponent(id);
  return (
    <AndamentoPazienteView
      endpointApi={`/api/guardian/patients/${idCodificato}/progress`}
      percorsoScheda={`/tutore/pazienti/${idCodificato}`}
      percorsoElenco="/tutore"
    />
  );
}

// Andamento del paziente lato tutore (RF_TT_2): riusa AndamentoPazienteView di RF_MD_2;
// l'API risponde 403 se il paziente non è associato al tutore.
export default function AndamentoPazienteTutorePage({
  params,
}: ParametriPagina) {
  return (
    <Suspense fallback={<AndamentoSkeleton />}>
      <ContenutoAndamentoTutore params={params} />
    </Suspense>
  );
}
