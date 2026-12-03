import { Suspense } from "react";
import {
  NuovoPianoSkeleton,
  PaginaNuovoPianoStimolazione,
} from "@/components/PaginaNuovoPianoStimolazione";

type ParametriPagina = {
  params: Promise<{ id: string }>;
};

async function ContenutoNuovoPiano({ params }: ParametriPagina) {
  const { id } = await params;
  return <PaginaNuovoPianoStimolazione pazienteId={id} />;
}

// Pagina di creazione del piano di stimolazione (RF_MD_1, UC_MD_2, UI_MD_2):
// il proxy riserva /medico al ruolo MEDICO; le API verificano l'associazione con il paziente.
export default function NuovoPianoStimolazionePage({
  params,
}: ParametriPagina) {
  return (
    <Suspense fallback={<NuovoPianoSkeleton />}>
      <ContenutoNuovoPiano params={params} />
    </Suspense>
  );
}
