import Link from "next/link";
import { Suspense } from "react";
import { ElencoQuestionariPaziente } from "@/components/ElencoQuestionariPaziente";
import { Skeleton } from "@/components/ui/skeleton";

type ParametriPagina = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ esito?: string }>;
};

async function ContenutoQuestionari({ params, searchParams }: ParametriPagina) {
  const [{ id }, { esito }] = await Promise.all([params, searchParams]);
  const pazienteId = encodeURIComponent(id);
  return (
    <>
      <Link href={`/medico/pazienti/${pazienteId}`} className="inline-flex min-h-11 items-center self-start text-lg underline underline-offset-4">
        ← Torna alla scheda del paziente
      </Link>
      <ElencoQuestionariPaziente
        endpointApi={`/api/doctor/patients/${pazienteId}/questionnaires`}
        percorsoNuovo={`/medico/pazienti/${pazienteId}/questionari/nuovo`}
        etichettaCrea="Crea questionario informativo"
        appenaCreato={esito === "creato"}
      />
    </>
  );
}

// Questionari informativi del paziente associato (RF_MD_7, RF_MD_9): stato e date, creazione e
// invio. Il proxy riserva l'area al medico; l'API verifica l'associazione con il paziente.
export default function QuestionariInformativiPage(props: ParametriPagina) {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Questionari informativi</h1>
        <p className="text-lg text-muted-foreground">
          Crea il questionario e invialo a un tutore del paziente o, se non ha tutori, al paziente.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-24 w-full rounded-xl" />}>
        <ContenutoQuestionari {...props} />
      </Suspense>
    </section>
  );
}
