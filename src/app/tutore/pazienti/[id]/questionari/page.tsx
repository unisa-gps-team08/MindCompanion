import Link from "next/link";
import { Suspense } from "react";
import { ElencoQuestionariTutore } from "@/components/ElencoQuestionariTutore";
import { Skeleton } from "@/components/ui/skeleton";

type ParametriPagina = { params: Promise<{ id: string }> };

// L'id del paziente è noto solo a runtime: l'elenco si legge dentro Suspense. Al componente client
// si passano solo stringhe: una funzione non può attraversare il confine server/client.
async function ElencoDelPaziente({ params }: ParametriPagina) {
  const { id } = await params;
  const percorsoScheda = `/tutore/pazienti/${encodeURIComponent(id)}`;
  return (
    <>
      <Link href={percorsoScheda} className="inline-flex min-h-11 items-center self-start text-lg underline underline-offset-4">
        ← Torna alla scheda del paziente
      </Link>
      <ElencoQuestionariTutore
        pazienteId={id}
        percorsoScheda={percorsoScheda}
        percorsoBaseQuestionari={`${percorsoScheda}/questionari`}
      />
    </>
  );
}

// Questionari medici e alimentari del paziente (RF_TT_8, RF_TT_5). Il proxy riserva l'area
// al tutore; l'API verifica che il paziente gli sia associato prima di restituire i questionari.
export default function QuestionariTutorePage({ params }: ParametriPagina) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Questionari</h1>
        <p className="text-lg text-muted-foreground">
          Compila e consulta i questionari medici e alimentari inviati per il paziente.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-40 w-full rounded-xl" />}>
        <ElencoDelPaziente params={params} />
      </Suspense>
    </section>
  );
}
