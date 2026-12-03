import Link from "next/link";
import { Suspense } from "react";
import { VisualizzaPianoAlimentarePage } from "@/components/VisualizzaPianoAlimentarePage";
import { Skeleton } from "@/components/ui/skeleton";

type PianoAlimentareAssociatoPageProps = {
  params: Promise<{ id: string }>;
  /** Base delle schede dei pazienti del ruolo, es. "/tutore/pazienti". */
  percorsoBaseScheda: string;
  /** Base dell'API del ruolo, es. "/api/guardian/patients". */
  endpointApiBase: string;
  /** Solo il nutrizionista crea, modifica ed elimina il piano. */
  gestionePiano: boolean;
};

// L'id del paziente è noto solo a runtime: link e contenuto si leggono dentro Suspense.
async function ContenutoPiano({ params, percorsoBaseScheda, endpointApiBase, gestionePiano }: PianoAlimentareAssociatoPageProps) {
  const { id } = await params;
  const percorsoScheda = `${percorsoBaseScheda}/${encodeURIComponent(id)}`;

  return (
    <>
      <Link href={percorsoScheda} className="inline-flex min-h-11 items-center self-start text-lg underline underline-offset-4">
        ← Torna alla scheda paziente
      </Link>
      <h1 className="text-2xl font-semibold">Piano alimentare</h1>
      {gestionePiano ? (
        <VisualizzaPianoAlimentarePage pazienteId={id} endpointApiBase={endpointApiBase} percorsoScheda={percorsoScheda} gestionePiano />
      ) : (
        <VisualizzaPianoAlimentarePage pazienteId={id} endpointApiBase={endpointApiBase} percorsoScheda={percorsoScheda} gestionePiano={false} />
      )}
    </>
  );
}

/**
 * Pagina del piano alimentare di un paziente associato, comune a nutrizionista (RF_NT_7) e
 * tutore (RF_TT_1). Il proxy riserva l'area al ruolo e l'API verifica l'associazione.
 */
export function PianoAlimentareAssociatoPage(props: PianoAlimentareAssociatoPageProps) {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <Suspense fallback={<Skeleton className="h-40 w-full rounded-xl" />}>
        <ContenutoPiano {...props} />
      </Suspense>
    </section>
  );
}
