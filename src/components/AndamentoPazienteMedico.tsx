"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { useCallback, useState } from "react";
import { AndamentoPazienteView } from "@/components/AndamentoPazienteView";
import { RiattivaPianoStimolazioneButton } from "@/components/RiattivaPianoStimolazioneButton";
import { ToastEsito, type DatiToast } from "@/components/ToastEsito";
import { buttonVariants } from "@/components/ui/button";
import type { RispostaAndamentoPaziente } from "@/lib/andamento";
import type { PianoStimolazioneDettaglio } from "@/lib/pianoStimolazione";

/**
 * Vista andamento lato medico (RF_MD_2, RF_MD_4, RF_MD_6, UC_MD_1, UI_MD_1):
 * mostra "Modifica piano di stimolazione" solo se il piano è ATTIVO (nota UC_MD_1);
 * se il piano è SOSPESO blocca la modifica e riusa "Riattiva piano" con dialog di conferma (4.a1–4.a2 / 7.a1).
 */
export function AndamentoPazienteMedico({
  pazienteId,
}: {
  pazienteId: string;
}) {
  const [toast, setToast] = useState<DatiToast | null>(null);
  const chiudiToast = useCallback(() => setToast(null), []);
  const idCodificato = encodeURIComponent(pazienteId);
  const percorsoScheda = `/medico/pazienti/${idCodificato}`;
  const percorsoModifica = `/medico/pazienti/${idCodificato}/piano/modifica`;

  function azionePiano(
    dati: RispostaAndamentoPaziente,
    aggiornaPiano: (piano: PianoStimolazioneDettaglio) => void,
  ) {
    if (!dati.piano) return null;

    if (dati.piano.stato === "SOSPESO") {
      return (
        <RiattivaPianoStimolazioneButton
          pazienteId={pazienteId}
          onRiattivato={(pianoAggiornato) => {
            aggiornaPiano(pianoAggiornato);
            setToast({
              id: Date.now(),
              tipo: "successo",
              messaggio:
                "Piano di stimolazione riattivato. Ora puoi modificare il piano e il paziente può avviare nuove sessioni.",
            });
          }}
        />
      );
    }

    return (
      <Link href={percorsoModifica} className={buttonVariants()}>
        <Pencil aria-hidden="true" className="size-4" />
        <span>Modifica piano di stimolazione</span>
      </Link>
    );
  }

  return (
    <>
      <AndamentoPazienteView
        endpointApi={`/api/doctor/patients/${idCodificato}/progress`}
        percorsoScheda={percorsoScheda}
        percorsoElenco="/medico"
        azioneSecondaria={azionePiano}
      />
      <ToastEsito toast={toast} onChiudi={chiudiToast} />
    </>
  );
}
