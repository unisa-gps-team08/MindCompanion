import { Suspense } from "react";
import { DettaglioSessionePaziente } from "@/components/DettaglioSessionePaziente";
import { IntestazionePagina } from "@/components/IntestazionePagina";
import { Skeleton } from "@/components/ui/skeleton";

type ParametriPagina = { params: Promise<{ sessioneId: string }> };

// sessioneId è noto solo a runtime: si legge dentro Suspense (come le altre route dinamiche).
async function ContenutoDettaglioSessione({ params }: ParametriPagina) {
  const { sessioneId } = await params;
  return <DettaglioSessionePaziente sessioneId={sessioneId} />;
}

// Dettaglio delle risposte di una sessione del paziente (RF_PZ_2, SC_PZ_4).
export default function DettaglioSessionePage({ params }: ParametriPagina) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 py-2 sm:py-4">
      <IntestazionePagina titolo="Dettaglio sessione" />
      <Suspense fallback={<Skeleton className="h-28 w-full rounded-2xl" />}>
        <ContenutoDettaglioSessione params={params} />
      </Suspense>
    </section>
  );
}
