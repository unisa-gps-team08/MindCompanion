"use client";

import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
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
import type { DestinatarioQuestionario } from "@/lib/questionario";

type InviaQuestionarioButtonProps = {
  /** Endpoint POST di invio, es. /api/doctor/patients/{id}/questionnaires/{qid}/send. */
  endpointInvio: string;
  destinatari: readonly DestinatarioQuestionario[];
  onInviato: () => void;
};

// InviaQuestionarioInformativoButton (RF_MD_9, tabella oggetti del RAD), comune anche al
// questionario alimentare (RF_NT_3): mostra a chi andrà il questionario (tutti i tutori
// associati o, se non ce ne sono, il paziente) e chiede conferma. Dopo l'invio il
// questionario non si modifica più (statechart).
export function InviaQuestionarioButton({
  endpointInvio,
  destinatari,
  onInviato,
}: InviaQuestionarioButtonProps) {
  const router = useRouter();
  const [aperto, setAperto] = useState(false);
  const [inCorso, setInCorso] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const alPaziente =
    destinatari.length === 1 && destinatari[0].ruolo === "PAZIENTE";

  function cambiaApertura(nuovo: boolean) {
    if (inCorso) return;
    setErrore(null);
    setAperto(nuovo);
  }

  async function conferma() {
    setInCorso(true);
    setErrore(null);
    try {
      const risposta = await fetch(endpointInvio, { method: "POST" });
      if (risposta.status === 401) {
        router.replace("/login");
        return;
      }
      if (risposta.ok) {
        setAperto(false);
        onInviato();
        return;
      }
      const dati = (await risposta.json().catch(() => ({}))) as {
        errore?: string;
      };
      setErrore(dati.errore ?? "Invio non riuscito, riprova.");
    } catch {
      setErrore(
        "Servizio non raggiungibile, controlla la connessione e riprova.",
      );
    } finally {
      setInCorso(false);
    }
  }

  return (
    <AlertDialog open={aperto} onOpenChange={cambiaApertura}>
      <Button className="h-11 px-4 text-base" onClick={() => setAperto(true)}>
        <Send aria-hidden="true" />
        Invia questionario
      </Button>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-secondary text-primary">
            <Send aria-hidden className="size-5" />
          </AlertDialogMedia>
          <AlertDialogTitle className="text-lg text-primary">
            Inviare il questionario?
          </AlertDialogTitle>
          <AlertDialogDescription>
            {alPaziente
              ? `Il paziente non ha tutori associati: il questionario sarà inviato a ${destinatari[0].nome} ${destinatari[0].cognome}.`
              : "Il questionario sarà inviato a tutti i tutori associati al paziente: vale la prima compilazione inviata."}{" "}
            Dopo l&apos;invio non potrai più modificarlo.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {!alPaziente && (
          <ul
            aria-label="Destinatari"
            className="flex flex-col gap-1 text-base"
          >
            {destinatari.map((destinatario) => (
              <li key={destinatario.id}>
                {destinatario.cognome} {destinatario.nome}
              </li>
            ))}
          </ul>
        )}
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
            {inCorso ? "Invio in corso…" : "Invia"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
