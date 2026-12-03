import { Suspense } from "react";
import { PaginaModificaPianoStimolazione } from "@/components/PaginaModificaPianoStimolazione";
import { NuovoPianoSkeleton } from "@/components/PaginaNuovoPianoStimolazione";

type ParametriPagina = {
  params: Promise<{ id: string }>;
};

async function ContenutoModificaPiano({ params }: ParametriPagina) {
  const { id } = await params;
  return <PaginaModificaPianoStimolazione pazienteId={id} />;
}

// Pagina di revisione del piano di stimolazione (RF_MD_4, UC_MD_1, SD_UC_MD_1):
// il proxy riserva /medico al ruolo MEDICO; le API verificano l'associazione con il paziente.
export default function ModificaPianoStimolazionePage({
  params,
}: ParametriPagina) {
  return (
    <Suspense fallback={<NuovoPianoSkeleton />}>
      <ContenutoModificaPiano params={params} />
    </Suspense>
  );
}
