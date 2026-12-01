import { Suspense } from "react";
import { IntestazionePagina } from "@/components/IntestazionePagina";
import { VisualizzaPianoAlimentarePage } from "@/components/VisualizzaPianoAlimentarePage";
import { Skeleton } from "@/components/ui/skeleton";

// Pagina del piano alimentare del paziente (RF_PZ_3, SC_PZ_2): accesso diretto
// dalla navigazione principale senza livelli di menu aggiuntivi (RNF_USA_4).
export default function PianoAlimentarePazientePage() {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <IntestazionePagina
        titolo="Piano alimentare"
        descrizione="Consulta i pasti della giornata o dell'intera settimana."
      />
      <Suspense fallback={<Skeleton className="h-40 w-full rounded-xl" />}>
        <VisualizzaPianoAlimentarePage
          endpointApi="/api/patient/meal-plan"
          gestionePiano={false}
        />
      </Suspense>
    </section>
  );
}
