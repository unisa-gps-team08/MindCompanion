import Link from "next/link";
import { Suspense } from "react";
import { RisposteQuestionario } from "@/components/RisposteQuestionario";
import { Skeleton } from "@/components/ui/skeleton";

type ParametriPagina = { params: Promise<{ id: string; qid: string }> };

// Con cacheComponents `params` è un dato dinamico e va letto dentro <Suspense>.
async function ContenutoRisposte({ params }: ParametriPagina) {
  const { id, qid } = await params;
  const pazienteId = encodeURIComponent(id);
  return (
    <>
      <Link
        href={`/nutrizionista/pazienti/${pazienteId}/questionari`}
        className="inline-flex min-h-11 items-center self-start text-lg underline underline-offset-4"
      >
        ← Torna ai questionari del paziente
      </Link>
      <RisposteQuestionario
        endpointApi={`/api/nutritionist/patients/${pazienteId}/questionnaires/${encodeURIComponent(qid)}`}
      />
    </>
  );
}

// RisposteQuestionarioAlimentarePage (RF_NT_2, tabella oggetti del RAD): il nutrizionista
// consulta le risposte definitive al questionario alimentare. Il proxy riserva l'area al
// nutrizionista; l'API verifica l'associazione con il paziente e lo stato del questionario.
export default function RisposteQuestionarioAlimentarePage({
  params,
}: ParametriPagina) {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <h1 className="text-2xl font-semibold">
        Risposte al questionario alimentare
      </h1>
      <Suspense fallback={<Skeleton className="h-40 w-full rounded-xl" />}>
        <ContenutoRisposte params={params} />
      </Suspense>
    </section>
  );
}
