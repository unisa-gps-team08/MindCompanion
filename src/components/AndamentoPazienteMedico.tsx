"use client";

import Link from "next/link";
import { Pencil, PlayCircle } from "lucide-react";
import { AndamentoPazienteView } from "@/components/AndamentoPazienteView";
import { buttonVariants } from "@/components/ui/button";
import type { RispostaAndamentoPaziente } from "@/lib/andamento";

/**
 * Vista andamento lato medico (RF_MD_2, RF_MD_4, UC_MD_1, UI_MD_1):
 * mostra "Modifica piano di stimolazione" solo se il piano è ATTIVO (nota UC_MD_1);
 * se il piano è SOSPESO blocca la modifica e offre "Riattiva piano" verso la scheda (4.a1).
 */
export function AndamentoPazienteMedico({
  pazienteId,
}: {
  pazienteId: string;
}) {
  const idCodificato = encodeURIComponent(pazienteId);
  const percorsoScheda = `/medico/pazienti/${idCodificato}`;
  const percorsoModifica = `/medico/pazienti/${idCodificato}/piano/modifica`;

  function azionePiano(dati: RispostaAndamentoPaziente) {
    if (!dati.piano) return null;

    if (dati.piano.stato === "SOSPESO") {
      return (
        <Link href={percorsoScheda} className={buttonVariants()}>
          <PlayCircle aria-hidden="true" className="size-4" />
          <span>Riattiva piano</span>
        </Link>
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
    <AndamentoPazienteView
      endpointApi={`/api/doctor/patients/${idCodificato}/progress`}
      percorsoScheda={percorsoScheda}
      percorsoElenco="/medico"
      azioneSecondaria={azionePiano}
    />
  );
}
