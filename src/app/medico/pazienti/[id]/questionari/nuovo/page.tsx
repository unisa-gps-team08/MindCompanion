import Link from "next/link";
import { Suspense } from "react";
import { CreaQuestionarioInformativoForm } from "@/components/CreaQuestionarioInformativoForm";

type ParametriPagina = { params: Promise<{ id: string }> };

// L'id del paziente è noto solo a runtime: il form si legge dentro Suspense.
async function FormDelPaziente({ params }: ParametriPagina) {
  const { id } = await params;
  return (
    <>
      <Link
        href={`/medico/pazienti/${encodeURIComponent(id)}/questionari`}
        className="inline-flex min-h-11 items-center self-start text-lg underline underline-offset-4"
      >
        ← Torna ai questionari
      </Link>
      <CreaQuestionarioInformativoForm pazienteId={id} />
    </>
  );
}

// Pagina di CreaQuestionarioInformativo (RF_MD_7). Il proxy riserva l'area al medico; l'API
// verifica che il paziente sia associato a lui prima di salvare.
export default function CreaQuestionarioInformativoPage({
  params,
}: ParametriPagina) {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">
          Crea questionario informativo
        </h1>
        <p className="text-lg text-muted-foreground">
          Scrivi le domande per conoscere lo stato del paziente. Dopo il
          salvataggio potrai inviarlo.
        </p>
      </div>
      <Suspense fallback={<p className="text-lg">Caricamento del form…</p>}>
        <FormDelPaziente params={params} />
      </Suspense>
    </section>
  );
}
