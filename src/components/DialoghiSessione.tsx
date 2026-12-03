"use client";

import { CheckCircle2Icon } from "lucide-react";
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

type DialogConfermaUscitaProps = {
  aperto: boolean;
  onCambiaApertura: (aperto: boolean) => void;
  inCorso: boolean;
  errore: string | null;
  onConfermaUscita: () => void;
};

// Dialog "Conferma uscita" / "Annulla" (UC_PZ_1 5.a2-5.a4, SD_UC_PZ_1 M2) con testi >= 18px.
export function DialogConfermaUscita({
  aperto,
  onCambiaApertura,
  inCorso,
  errore,
  onConfermaUscita,
}: DialogConfermaUscitaProps) {
  return (
    <AlertDialog open={aperto} onOpenChange={onCambiaApertura}>
      <AlertDialogContent className="max-w-md p-6 sm:max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-2xl font-bold text-primary">
            Vuoi uscire dalla sessione?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-lg leading-relaxed text-foreground">
            Le risposte confermate restano salvate, ma la sessione termina qui.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {errore && (
          <p
            role="alert"
            className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-lg font-medium text-destructive"
          >
            {errore}
          </p>
        )}

        <AlertDialogFooter className="-mx-6 -mb-6 mt-2 gap-3 p-6">
          <AlertDialogCancel
            disabled={inCorso}
            className="h-12 px-5 text-lg font-semibold text-foreground"
          >
            Annulla
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
            onClick={onConfermaUscita}
            disabled={inCorso}
            className="h-12 px-6 text-lg font-semibold"
          >
            {inCorso ? "Salvataggio…" : "Conferma uscita"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

type MessaggioConfermaDialogProps = {
  aperto: boolean;
  punteggio: number;
  totale: number;
  onChiudi: () => void;
};

// Boundary MessaggioConfermaDialog (SD_UC_PZ_1 M3, UI_PZ_1 fig_63): esito positivo e punteggio.
export function MessaggioConfermaDialog({
  aperto,
  punteggio,
  totale,
  onChiudi,
}: MessaggioConfermaDialogProps) {
  return (
    <AlertDialog open={aperto}>
      <AlertDialogContent className="max-w-md p-6 sm:max-w-lg">
        <AlertDialogHeader>
          <AlertDialogMedia className="size-12 bg-success/15 text-success">
            <CheckCircle2Icon aria-hidden="true" className="size-7" />
          </AlertDialogMedia>
          <AlertDialogTitle className="text-2xl font-bold text-primary">
            Sessione completata correttamente
          </AlertDialogTitle>
          <AlertDialogDescription className="text-lg leading-relaxed text-foreground">
            I tuoi risultati sono stati salvati nello storico.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="rounded-xl border-2 border-primary/25 bg-secondary px-5 py-4 text-center">
          <p className="text-lg font-medium text-foreground">
            Punteggio ottenuto su {totale} esercizi
          </p>
          <p className="text-3xl font-bold text-primary">{punteggio} / 100</p>
        </div>

        <AlertDialogFooter className="-mx-6 -mb-6 mt-2 p-6">
          <AlertDialogAction
            type="button"
            onClick={onChiudi}
            className="h-12 w-full px-8 text-lg font-semibold sm:w-auto"
          >
            Chiudi
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
