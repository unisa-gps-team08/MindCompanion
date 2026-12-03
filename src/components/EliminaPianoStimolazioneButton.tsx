"use client";

import { AlertTriangle, Trash2 } from "lucide-react";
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

type EliminaPianoStimolazioneButtonProps = {
  pazienteId: string;
  /** Invocata dopo l'eliminazione (o se il piano risultava già assente) per aggiornare la scheda. */
  onEliminato: () => void;
};

type RispostaEliminazione = {
  errore?: string;
  pianoAssente?: boolean;
};

/**
 * Pulsante "Elimina piano" con dialog di conferma per RF_MD_10 (EliminazionePianoStimolazione).
 * Segnala eventuali errori di rete o di database lasciando il dialog aperto per consentire un nuovo tentativo.
 */
export function EliminaPianoStimolazioneButton({
  pazienteId,
  onEliminato,
}: EliminaPianoStimolazioneButtonProps) {
  const router = useRouter();
  const [aperto, setAperto] = useState(false);
  const [inCorso, setInCorso] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  function cambiaApertura(nuovo: boolean) {
    // Mentre la richiesta DELETE è in corso la finestra resta aperta.
    if (inCorso) return;
    setErrore(null);
    setAperto(nuovo);
  }

  async function conferma() {
    setInCorso(true);
    setErrore(null);
    try {
      const risposta = await fetch(
        `/api/doctor/patients/${encodeURIComponent(pazienteId)}/stimulation-plan`,
        {
          method: "DELETE",
          cache: "no-store",
        },
      );

      if (risposta.status === 401) {
        router.replace("/login");
        return;
      }

      const dati = (await risposta
        .json()
        .catch(() => ({}))) as RispostaEliminazione;

      // Anche "piano già assente" porta allo stato voluto: il paziente è senza piano.
      if (risposta.ok || dati.pianoAssente === true) {
        setAperto(false);
        onEliminato();
        return;
      }

      setErrore(
        dati.errore ??
          "Impossibile eliminare il piano di stimolazione. Nessuna modifica è stata applicata, riprova.",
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
        variant="destructive"
        className="h-10 px-4 text-sm"
        onClick={() => setAperto(true)}
      >
        <Trash2 aria-hidden="true" className="size-4" />
        <span>Elimina piano</span>
      </Button>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <AlertTriangle aria-hidden className="size-5" />
          </AlertDialogMedia>
          <AlertDialogTitle className="text-lg text-primary">
            Eliminare il piano di stimolazione?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Il piano di stimolazione del paziente verrà eliminato
            definitivamente. Le sessioni già svolte resteranno disponibili nello
            storico dell&apos;andamento e potrai creare un nuovo piano in
            qualsiasi momento.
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
            variant="destructive"
            onClick={conferma}
            disabled={inCorso}
          >
            {inCorso ? "Eliminazione in corso…" : "Elimina piano"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
