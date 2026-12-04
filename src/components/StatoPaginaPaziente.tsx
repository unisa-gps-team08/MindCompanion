import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/** Segnaposto di caricamento delle pagine di storico del paziente. */
export function CaricamentoPaziente() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <Skeleton className="h-28 w-full rounded-2xl" />
      <Skeleton className="h-28 w-full rounded-2xl" />
      <Skeleton className="h-28 w-full rounded-2xl" />
    </div>
  );
}

/** Messaggio di errore con testo da 18 px e il solo pulsante "Riprova". */
export function ErrorePaziente({
  messaggio,
  onRiprova,
}: {
  messaggio: ReactNode;
  onRiprova?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-4 rounded-2xl border-2 border-destructive/40 bg-card p-6"
    >
      <p className="text-lg text-foreground">{messaggio}</p>
      {onRiprova && (
        <Button size="lg" className="text-lg" onClick={onRiprova}>
          Riprova
        </Button>
      )}
    </div>
  );
}
