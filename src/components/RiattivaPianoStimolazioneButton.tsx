"use client";

import { PlayCircle } from "lucide-react";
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
import { cn } from "@/lib/utils";

type RiattivaPianoStimolazioneButtonProps = {
  pazienteId: string;
  /** Invocata dopo la riattivazione con il piano aggiornato allo stato ATTIVO. */
  onRiattivato: (piano: PianoStimolazioneDettaglio) => void;
  /** Classi opzionali per adattare il pulsante al contesto (scheda, andamento, modifica). */
  className?: string;
};

type RispostaRiattivazione = {
  piano?: PianoStimolazioneDettaglio;
  errore?: string;
};

/**
 * Pulsante "Riattiva piano" con dialog di conferma per RF_MD_6 (RiattivazionePianoStimolazione,
 * statechart del piano, UC_MD_1 flusso 4.a1–4.a2 / 7.a1). Riusato nella scheda del paziente e
 * nei flussi di RF_MD_4 quando il piano è sospeso.
 */
export function RiattivaPianoStimolazioneButton({
  pazienteId,
  onRiattivato,
  className,
}: RiattivaPianoStimolazioneButtonProps) {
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
        `/api/doctor/patients/${encodeURIComponent(pazienteId)}/stimulation-plan/reactivate`,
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
        .catch(() => ({}))) as RispostaRiattivazione;

      if (risposta.ok && dati.piano) {
        setAperto(false);
        onRiattivato(dati.piano);
        return;
      }

      setErrore(
        dati.errore ??
          "Impossibile riattivare il piano di stimolazione. Riprova più tardi.",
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
        className={cn("h-10 px-4 text-sm", className)}
        onClick={() => setAperto(true)}
      >
        <PlayCircle aria-hidden="true" className="size-4" />
        <span>Riattiva piano</span>
      </Button>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-secondary text-primary">
            <PlayCircle aria-hidden="true" className="size-5" />
          </AlertDialogMedia>
          <AlertDialogTitle className="text-lg text-primary">
            Riattivare il piano di stimolazione?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Il piano di stimolazione tornerà nello stato Attivo con i parametri
            correnti. Il paziente potrà nuovamente avviare le sessioni di
            esercizi e potrai modificare il piano in qualsiasi momento.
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
            {inCorso ? "Riattivazione in corso…" : "Riattiva piano"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
