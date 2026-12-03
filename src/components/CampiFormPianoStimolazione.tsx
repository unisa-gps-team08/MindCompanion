"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { Avviso } from "@/components/Avviso";
import {
  CampoNumeroEsercizi,
  SelettoreLivelloDifficolta,
} from "@/components/CampiParametriPianoStimolazione";
import { Button, buttonVariants } from "@/components/ui/button";
import type { StatoFormPianoStimolazione } from "@/hooks/useFormPianoStimolazione";

type CampiFormPianoStimolazioneProps = {
  form: StatoFormPianoStimolazione;
  intestazione: ReactNode;
  etichettaLivello?: string;
  percorsoAnnulla: string;
  etichettaAnnulla: string;
  etichettaInvia: string;
  etichettaInvioInCorso: string;
};

/**
 * Struttura condivisa del form parametri del piano di stimolazione (RF_MD_1, RF_MD_4):
 * renderizza l'intestazione specifica, l'avviso di errore, i due campi, il focus automatico
 * sul primo campo non valido e i pulsanti d'azione.
 */
export function CampiFormPianoStimolazione({
  form,
  intestazione,
  etichettaLivello,
  percorsoAnnulla,
  etichettaAnnulla,
  etichettaInvia,
  etichettaInvioInCorso,
}: CampiFormPianoStimolazioneProps) {
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (form.tentativiFalliti === 0) return;
    formRef.current
      ?.querySelector<HTMLElement>(
        '[aria-invalid="true"], [data-errore-campo="true"]',
      )
      ?.focus();
  }, [form.tentativiFalliti]);

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={form.gestisciInvio}
      className="flex flex-col gap-5"
    >
      {intestazione}

      {form.messaggioErrore && (
        <Avviso tipo="errore">{form.messaggioErrore}</Avviso>
      )}

      <SelettoreLivelloDifficolta
        valore={form.livello}
        errore={form.errori.livelloDifficolta}
        disabilitato={form.inCorso}
        etichetta={etichettaLivello}
        onSeleziona={form.selezionaLivello}
      />

      <CampoNumeroEsercizi
        valore={form.numeroEsercizi}
        errore={form.errori.numeroEsercizi}
        disabilitato={form.inCorso}
        onCambia={form.aggiornaNumeroEsercizi}
      />

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        <Link
          href={percorsoAnnulla}
          className={buttonVariants({
            variant: "outline",
            className: "h-11 px-5 text-base",
          })}
        >
          {etichettaAnnulla}
        </Link>
        <Button
          type="submit"
          disabled={form.inCorso}
          className="h-11 px-5 text-base"
        >
          {form.inCorso ? etichettaInvioInCorso : etichettaInvia}
        </Button>
      </div>
    </form>
  );
}
