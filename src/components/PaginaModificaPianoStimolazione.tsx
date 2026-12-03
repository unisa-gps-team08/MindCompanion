"use client";

import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { Avviso } from "@/components/Avviso";
import { ContenitorePianoStimolazione } from "@/components/ContenitorePianoStimolazione";
import { ModificaPianoStimolazioneForm } from "@/components/ModificaPianoStimolazioneForm";
import { buttonVariants } from "@/components/ui/button";

/**
 * Contenitore della pagina /medico/pazienti/[id]/piano/modifica (RF_MD_4, UC_MD_1):
 * carica i parametri correnti del piano attivo; blocca la modifica se il piano è sospeso
 * (flussi 4.a1 / 7.a1–7.a2) offrendo "Riattiva piano" verso la scheda del paziente.
 */
export function PaginaModificaPianoStimolazione({
  pazienteId,
}: {
  pazienteId: string;
}) {
  const idCodificato = encodeURIComponent(pazienteId);
  const percorsoScheda = `/medico/pazienti/${idCodificato}`;
  const percorsoAndamento = `/medico/pazienti/${idCodificato}/andamento`;

  return (
    <ContenitorePianoStimolazione
      pazienteId={pazienteId}
      titolo="Modifica piano di stimolazione"
      percorsoRitornoErrore={percorsoAndamento}
      etichettaRitornoErrore="Torna all'andamento"
    >
      {({ piano, segnalaAccessoNegato, segnalaPianoSospeso }) => {
        if (!piano) {
          return (
            <div className="flex flex-col items-start gap-4">
              <Avviso tipo="informazione">
                Questo paziente non ha ancora un piano di stimolazione
                assegnato.
              </Avviso>
              <div className="flex flex-wrap gap-3">
                <Link
                  href={percorsoScheda}
                  className={buttonVariants({
                    variant: "outline",
                    className: "h-11 px-5 text-base",
                  })}
                >
                  Torna alla scheda paziente
                </Link>
                <Link
                  href={`/medico/pazienti/${idCodificato}/piano/nuovo`}
                  className={buttonVariants({
                    className: "h-11 px-5 text-base",
                  })}
                >
                  Aggiungi piano di stimolazione
                </Link>
              </div>
            </div>
          );
        }

        if (piano.stato === "SOSPESO") {
          return (
            <div className="flex flex-col items-start gap-4">
              <Avviso tipo="informazione">
                Piano sospeso: modifica non consentita. Riattiva il piano dalla
                scheda del paziente prima di modificarne i parametri.
              </Avviso>
              <div className="flex flex-wrap gap-3">
                <Link
                  href={percorsoAndamento}
                  className={buttonVariants({
                    variant: "outline",
                    className: "h-11 px-5 text-base",
                  })}
                >
                  Torna all&apos;andamento
                </Link>
                <Link
                  href={percorsoScheda}
                  className={buttonVariants({
                    className: "h-11 px-5 text-base",
                  })}
                >
                  <PlayCircle aria-hidden="true" className="size-4" />
                  <span>Riattiva piano</span>
                </Link>
              </div>
            </div>
          );
        }

        return (
          <ModificaPianoStimolazioneForm
            pazienteId={pazienteId}
            pianoIniziale={piano}
            percorsoScheda={percorsoScheda}
            onAccessoNegato={segnalaAccessoNegato}
            onPianoSospeso={segnalaPianoSospeso}
          />
        );
      }}
    </ContenitorePianoStimolazione>
  );
}
