"use client";

import Link from "next/link";
import { Avviso } from "@/components/Avviso";
import {
  ContenitorePianoStimolazione,
  NuovoPianoSkeleton,
} from "@/components/ContenitorePianoStimolazione";
import { CreaPianoStimolazioneForm } from "@/components/CreaPianoStimolazioneForm";
import { buttonVariants } from "@/components/ui/button";
import { ETICHETTE_STATO_PIANO } from "@/lib/pianoStimolazione";

export { NuovoPianoSkeleton };

/**
 * Contenitore della pagina /medico/pazienti/[id]/piano/nuovo (RF_MD_1, UC_MD_2):
 * verifica associazione (403) e assenza di un piano esistente prima di mostrare il modulo.
 */
export function PaginaNuovoPianoStimolazione({
  pazienteId,
}: {
  pazienteId: string;
}) {
  const percorsoScheda = `/medico/pazienti/${encodeURIComponent(pazienteId)}`;

  return (
    <ContenitorePianoStimolazione
      pazienteId={pazienteId}
      titolo="Crea piano di stimolazione"
      percorsoRitornoErrore={percorsoScheda}
      etichettaRitornoErrore="Torna alla scheda paziente"
    >
      {({ paziente, piano, segnalaAccessoNegato }) =>
        piano ? (
          <div className="flex flex-col items-start gap-4">
            <Avviso tipo="informazione">
              Questo paziente ha già un piano di stimolazione nello stato{" "}
              <strong>{ETICHETTE_STATO_PIANO[piano.stato]}</strong>. Ogni
              paziente può avere al massimo un piano di stimolazione.
            </Avviso>
            <Link
              href={percorsoScheda}
              className={buttonVariants({ className: "h-11 px-5 text-base" })}
            >
              Torna alla scheda paziente
            </Link>
          </div>
        ) : (
          <CreaPianoStimolazioneForm
            paziente={paziente}
            percorsoScheda={percorsoScheda}
            onAccessoNegato={segnalaAccessoNegato}
          />
        )
      }
    </ContenitorePianoStimolazione>
  );
}
