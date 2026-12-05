"use client";

import { LogOutIcon } from "lucide-react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

type ConfermaUscitaQuestionarioProps = {
  disabilitato: boolean;
  /** Salva la bozza; restituisce true se è stata salvata. */
  salvaBozza: () => Promise<boolean>;
  onUscita: () => void;
};

// Uscita dalla compilazione (RF_PZ_4, flusso 4.a1-4.a4): "Chiudi" apre la conferma; con
// "Conferma uscita" si salva la bozza e si torna indietro, con "Annulla" si resta sul modulo.
// Se la bozza non si salva si resta sulla pagina, così nessuna risposta va persa (RNF_AFF_2).
export function ConfermaUscitaQuestionario({ disabilitato, salvaBozza, onUscita }: ConfermaUscitaQuestionarioProps) {
  const [aperto, setAperto] = useState(false);
  const [inUscita, setInUscita] = useState(false);

  async function conferma() {
    setInUscita(true);
    const salvata = await salvaBozza();
    setInUscita(false);
    setAperto(false);
    if (salvata) onUscita();
  }

  return (
    <AlertDialog open={aperto} onOpenChange={(valore) => !inUscita && setAperto(valore)}>
      <Button type="button" variant="ghost" className="h-11 px-4 text-base" disabled={disabilitato} onClick={() => setAperto(true)}>
        <LogOutIcon aria-hidden="true" />
        Chiudi
      </Button>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl text-primary">Conferma uscita</AlertDialogTitle>
          <AlertDialogDescription className="text-lg">
            Vuoi uscire dal questionario? Salviamo le tue risposte come bozza: potrai continuare quando vuoi.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11 px-4 text-base" disabled={inUscita}>
            Annulla
          </AlertDialogCancel>
          <AlertDialogAction type="button" className="h-11 px-4 text-base" onClick={() => void conferma()} disabled={inUscita}>
            {inUscita ? "Salvataggio in corso…" : "Conferma uscita"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
