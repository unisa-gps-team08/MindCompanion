import { Suspense } from "react";
import type { AzioneSchedaPaziente } from "@/components/DettaglioAnagraficoPaziente";
import { SchedaPazientePage } from "@/components/SchedaPazientePage";
import { Skeleton } from "@/components/ui/skeleton";

type SchedaPazienteAssociatoPageProps = {
  params: Promise<{ id: string }>;
  endpointApiBase: string;
  percorsoElenco: string;
  percorsoBaseScheda: string;
  azioni: readonly AzioneSchedaPaziente[];
};

async function ContenutoScheda({
  params,
  ...resto
}: SchedaPazienteAssociatoPageProps) {
  const { id } = await params;

  return (
    <SchedaPazientePage
      pazienteId={id}
      etichettaElenco="I miei pazienti"
      {...resto}
    />
  );
}

/**
 * Scheda anagrafica del paziente associato, comune ai ruoli medico e tutore (RF_MD_3, RF_TT_9).
 * L'id si legge dentro Suspense; l'API verifica l'associazione con il paziente.
 */
export function SchedaPazienteAssociatoPage(
  props: SchedaPazienteAssociatoPageProps,
) {
  return (
    <Suspense fallback={<Skeleton className="h-52 w-full rounded-xl" />}>
      <ContenutoScheda {...props} />
    </Suspense>
  );
}
