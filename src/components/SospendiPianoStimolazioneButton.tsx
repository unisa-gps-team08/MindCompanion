"use client";

import { PauseCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { PianoStimolazioneDettaglio } from "@/lib/pianoStimolazione";

type SospendiPianoStimolazioneButtonProps = {
  pazienteId: string;
  /** Invocata dopo la sospensione con il piano aggiornato allo stato SOSPESO. */
  onSospeso: (piano: PianoStimolazioneDettaglio) => void;
};

type RispostaSospensione = {
  piano?: PianoStimolazioneDettaglio;
  errore?: string;
};

/**
 * Pulsante "Sospendi piano" con dialog di conferma per RF_MD_5 (SC_MD_4, SospensionePianoStimolazione).
 * Segnala eventuali errori lasciando il dialog aperto per consentire un nuovo tentativo.
 */
export function SospendiPianoStimolazioneButton({
  pazienteId,
  onSospeso,
}: SospendiPianoStimolazioneButtonProps) {
  const router = useRouter();
  const [aperto, setAperto] = useState(false);
  const [inCorso, setInCorso] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  function cambiaApertura(nuovo: boolean) {
    // Mentre la richiesta POST è in corso la finestra resta aperta.
    if (inCorso) return;
    setErrore(null);
    setAperto(nuovo);
  }

  async function conferma() {
    setInCorso(true);
    setErrore(null);
    try {
      const risposta = await fetch(
        `/api/doctor/patients/${encodeURIComponent(pazienteId)}/stimulation-plan/suspend`,
        {
          method: "POST",
          cache: "no-store",
        },
      );

      if (risposta.status === 401) {
        router.replace("/login");
        return;
      }

      const dati = (await risposta
        .json()
        .catch(() => ({}))) as RispostaSospensione;

      if (risposta.ok && dati.piano) {
        setAperto(false);
        onSospeso(dati.piano);
        return;
      }

      setErrore(
        dati.errore ??
          "Impossibile sospendere il piano di stimolazione. Riprova più tardi.",
      );
    } catch {
      setErrore(
        "Errore di rete: impossibile raggiungere il servizio. Controlla la connessione e riprova.",
      );
    } finally {
      setInCorso(false);
    }
  }

  return (
    <AlertDialog open={aperto} onOpenChange={cambiaApertura}>
      <Button
        type="button"
        variant="outline"
        className="h-10 px-4 text-sm"
        onClick={() => setAperto(true)}
      >
        <PauseCircle aria-hidden="true" className="size-4" />
        <span>Sospendi piano</span>
      </Button>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-secondary text-primary">
            <PauseCircle aria-hidden="true" className="size-5" />
          </AlertDialogMedia>
          <AlertDialogTitle className="text-lg text-primary">
            Sospendere il piano di stimolazione?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Il piano di stimolazione passerà nello stato Sospeso e il paziente
            non potrà avviare nuove sessioni finché il piano non verrà
            riattivato. Le sessioni già svolte resteranno consultabili nello
            storico.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {errore && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {errore}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={inCorso}>Annulla</AlertDialogCancel>
          <AlertDialogAction
            type="button"
            onClick={conferma}
            disabled={inCorso}
          >
            {inCorso ? "Sospensione in corso…" : "Sospendi piano"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
