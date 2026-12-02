import { Suspense } from "react";
import { SchedaPazientePage } from "@/components/SchedaPazientePage";
import { Skeleton } from "@/components/ui/skeleton";

type ParametriPagina = { params: Promise<{ id: string }> };

async function ContenutoScheda({ params }: ParametriPagina) {
  const { id } = await params;

  return (
    <SchedaPazientePage
      pazienteId={id}
      endpointApiBase="/api/guardian/patients"
      percorsoElenco="/tutore"
      percorsoBaseScheda="/tutore/pazienti"
      etichettaElenco="I miei pazienti"
      azioni={[]}
    />
  );
}

// Scheda anagrafica del paziente associato (RF_TT_9). Le azioni (andamento, piano alimentare,
// questionari) le aggiungono i rispettivi requisiti; l'API verifica l'associazione.
export default function SchedaPazienteTutorePage({ params }: ParametriPagina) {
  return (
    <Suspense fallback={<Skeleton className="h-52 w-full rounded-xl" />}>
      <ContenutoScheda params={params} />
    </Suspense>
  );
}
