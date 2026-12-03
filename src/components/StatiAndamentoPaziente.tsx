import Link from "next/link";
import { ShieldAlert, TrendingUp } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/** Segnaposto di caricamento della vista di andamento (condiviso con Suspense delle pagine). */
export function AndamentoSkeleton() {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5">
      <Skeleton className="h-14 w-80 max-w-full rounded-lg" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
      <Skeleton className="h-56 w-full rounded-xl" />
    </section>
  );
}

/** Pannello di accesso negato (403) quando il paziente non è associato all'utente autenticato. */
export function AccessoNegatoAndamento({
  messaggio,
  percorsoElenco,
}: {
  messaggio: string;
  percorsoElenco: string;
}) {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5">
      <div
        role="alert"
        className="flex flex-col items-start gap-4 rounded-xl border border-destructive/30 bg-card p-6 shadow-xs"
      >
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
            <ShieldAlert aria-hidden="true" className="size-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-destructive">
              Accesso negato
            </h1>
            <p className="text-sm text-foreground">{messaggio}</p>
          </div>
        </div>
        <Link
          href={percorsoElenco}
          className={buttonVariants({ variant: "default", size: "default" })}
        >
          Torna a I miei pazienti
        </Link>
      </div>
    </section>
  );
}

/** Messaggio dedicato allo stato vuoto dell'andamento (UC_MD_1 flusso alternativo 6.a1). */
export function AndamentoVuoto() {
  return (
    <div className="flex flex-col items-start gap-2 rounded-xl border border-dashed border-border bg-card p-6 shadow-xs">
      <div className="flex items-center gap-2.5 text-primary">
        <TrendingUp aria-hidden="true" className="size-5 shrink-0" />
        <h2 className="text-lg font-semibold">Nessuna sessione svolta</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Il paziente non ha ancora svolto sessioni di stimolazione cognitiva. I
        punteggi, la frequenza e lo storico delle sessioni appariranno qui al
        completamento della prima sessione.
      </p>
    </div>
  );
}
