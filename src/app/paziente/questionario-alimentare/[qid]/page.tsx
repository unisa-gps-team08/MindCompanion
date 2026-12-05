import { Suspense } from "react";
import { QuestionarioAlimentareForm } from "@/components/QuestionarioAlimentareForm";
import { Skeleton } from "@/components/ui/skeleton";

type ParametriPagina = { params: Promise<{ qid: string }> };

// L'id è noto solo a runtime: il form si legge dentro Suspense.
async function FormDelQuestionario({ params }: ParametriPagina) {
  const { qid } = await params;
  return <QuestionarioAlimentareForm questionarioId={qid} />;
}

// CompilaQuestionarioPianoAlimentare (RF_PZ_4, UC_PZ_2). L'API verifica che il paziente sia il
// destinatario del questionario alimentare; testi e campi grandi come nelle altre pagine (RNF_USA_3).
export default function CompilaQuestionarioAlimentarePage({ params }: ParametriPagina) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-primary">Questionario alimentare</h1>
        <p className="text-lg leading-relaxed text-foreground">
          Rispondi con calma alle domande del nutrizionista. Le risposte si salvano da sole come bozza: puoi
          uscire e riprendere quando vuoi. Le domande obbligatorie sono indicate accanto al testo.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-40 w-full rounded-xl" />}>
        <FormDelQuestionario params={params} />
      </Suspense>
    </section>
  );
}
