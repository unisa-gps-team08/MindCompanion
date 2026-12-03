import { Suspense } from "react";
import { HomePazientePage } from "@/components/HomePazientePage";
import { Skeleton } from "@/components/ui/skeleton";

// Home del paziente (UI_PZ_1, RNF_USA_2): accesso diretto in 1 tocco alla sessione giornaliera.
export default function AreaPazientePage() {
  return (
    <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6">
      <Suspense fallback={<Skeleton className="h-56 w-full rounded-2xl" />}>
        <HomePazientePage />
      </Suspense>
    </section>
  );
}
