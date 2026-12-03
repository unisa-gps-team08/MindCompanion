import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";

type ParametriPaginaQuestionari = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ esito?: string }>;
};

type PaginaQuestionariPazienteProps = ParametriPaginaQuestionari & {
  titolo: string;
  descrizione: string;
  /** Base della scheda paziente del ruolo, es. /medico/pazienti. */
  percorsoBaseScheda: string;
  /** Elenco del ruolo, con il proprio endpoint e il proprio pulsante di invio. */
  elenco: (pazienteId: string, appenaCreato: boolean) => ReactNode;
};

async function ContenutoQuestionari({
  params,
  searchParams,
  percorsoBaseScheda,
  elenco,
}: PaginaQuestionariPazienteProps) {
  const [{ id }, { esito }] = await Promise.all([params, searchParams]);
  return (
    <>
      <Link
        href={`${percorsoBaseScheda}/${encodeURIComponent(id)}`}
        className="inline-flex min-h-11 items-center self-start text-lg underline underline-offset-4"
      >
        ← Torna alla scheda del paziente
      </Link>
      {elenco(id, esito === "creato")}
    </>
  );
}

// Pagina dei questionari di un paziente associato, comune al questionario informativo (RF_MD_7,
// RF_MD_9) e a quello alimentare (RF_NT_3). Il proxy riserva l'area al ruolo; l'API verifica
// l'associazione con il paziente.
export function PaginaQuestionariPaziente(
  props: PaginaQuestionariPazienteProps,
) {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">{props.titolo}</h1>
        <p className="text-lg text-muted-foreground">{props.descrizione}</p>
      </div>
      <Suspense fallback={<Skeleton className="h-24 w-full rounded-xl" />}>
        <ContenutoQuestionari {...props} />
      </Suspense>
    </section>
  );
}
