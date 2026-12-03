"use client";

import { useState } from "react";
import { CampiFormPianoStimolazione } from "@/components/CampiFormPianoStimolazione";
import { ConfermaPianoCreato } from "@/components/CampiParametriPianoStimolazione";
import { useFormPianoStimolazione } from "@/hooks/useFormPianoStimolazione";
import type { PianoStimolazioneDettaglio } from "@/lib/pianoStimolazione";
import type { PazienteAssociato } from "@/lib/validazioneRicercaPazienti";

type CreaPianoStimolazioneFormProps = {
  paziente: PazienteAssociato;
  percorsoScheda: string;
  onAccessoNegato: (messaggio: string) => void;
};

/**
 * CreaPianoStimolazioneForm (RF_MD_1, UC_MD_2, UI_MD_2):
 * consente al medico di impostare livello di difficoltà (1–5) e numero di esercizi (5–20),
 * gestendo validazione inline (8.e1), annullamento (7.a1–7.a2), errore di connessione con
 * conservazione dei valori (9.e1–9.e2) e schermata di conferma di creazione.
 */
export function CreaPianoStimolazioneForm({
  paziente,
  percorsoScheda,
  onAccessoNegato,
}: CreaPianoStimolazioneFormProps) {
  const [pianoCreato, setPianoCreato] =
    useState<PianoStimolazioneDettaglio | null>(null);

  const form = useFormPianoStimolazione({
    pazienteId: paziente.id,
    metodo: "POST",
    messaggioCampiNonValidi:
      "Compila correttamente tutti i parametri obbligatori prima di confermare.",
    messaggioErroreDefault:
      "Impossibile salvare il piano di stimolazione. Controlla la connessione e riprova.",
    messaggioErroreRete:
      "Errore di connessione durante il salvataggio. I valori inseriti sono stati conservati: riprova o annulla.",
    onAccessoNegato,
    onSuccesso: setPianoCreato,
  });

  if (pianoCreato) {
    return (
      <ConfermaPianoCreato
        piano={pianoCreato}
        percorsoScheda={percorsoScheda}
      />
    );
  }

  return (
    <CampiFormPianoStimolazione
      form={form}
      intestazione={
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Parametri del piano · Tutti i campi contrassegnati con * sono
          obbligatori
        </p>
      }
      percorsoAnnulla={percorsoScheda}
      etichettaAnnulla="Annulla"
      etichettaInvia="Conferma"
      etichettaInvioInCorso="Salvataggio in corso..."
    />
  );
}
