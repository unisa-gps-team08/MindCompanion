import { Suspense } from "react";
import { IntestazionePagina } from "@/components/IntestazionePagina";
import { SessioneEserciziForm } from "@/components/SessioneEserciziForm";
import { Skeleton } from "@/components/ui/skeleton";

// Pagina di svolgimento della sessione di stimolazione cognitiva (RF_PZ_1, RF_PZ_6, UI_PZ_1).
export default function EserciziPazientePage() {
  return (
    <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6">
      <IntestazionePagina titolo="Sessione di stimolazione" />
      <Suspense fallback={<Skeleton className="h-72 w-full rounded-2xl" />}>
        <SessioneEserciziForm />
      </Suspense>
    </section>
  );
}
