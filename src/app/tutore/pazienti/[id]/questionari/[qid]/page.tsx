import Link from "next/link";
import { Suspense } from "react";
import { QuestionarioInformativoForm } from "@/components/QuestionarioInformativoForm";
import { Skeleton } from "@/components/ui/skeleton";

type ParametriPagina = { params: Promise<{ id: string; qid: string }> };

// Gli id sono noti solo a runtime: il form si legge dentro Suspense.
async function FormDelQuestionario({ params }: ParametriPagina) {
  const { id, qid } = await params;
  const percorsoElenco = `/tutore/pazienti/${encodeURIComponent(id)}/questionari`;
  return (
    <>
      <Link href={percorsoElenco} className="inline-flex min-h-11 items-center self-start text-lg underline underline-offset-4">
        ← Torna ai questionari
      </Link>
      <QuestionarioInformativoForm
        questionarioId={qid}
        percorsoElenco={percorsoElenco}
        mostraIntestazioneTipo
        confermaUscita
      />
    </>
  );
}

// Compilazione del questionario medico (RF_TT_8, UI_TT_1) o alimentare (RF_TT_5). L'API verifica
// che il tutore sia tra i destinatari e che il paziente gli sia associato.
export default function CompilaQuestionarioPage({ params }: ParametriPagina) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6">
      <Suspense fallback={<Skeleton className="h-40 w-full rounded-xl" />}>
        <FormDelQuestionario params={params} />
      </Suspense>
    </section>
  );
}
