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
// questionario alimentare (RF_NT_3): scelta del tutore destinatario, o il paziente se non ha
// tutori, e conferma. Dopo l'invio il questionario non si modifica più (statechart).
export function InviaQuestionarioButton({
  endpointInvio,
  destinatari,
  onInviato,
}: InviaQuestionarioButtonProps) {
  const router = useRouter();
  const [aperto, setAperto] = useState(false);
  const [scelto, setScelto] = useState<string | null>(
    destinatari.length === 1 ? destinatari[0].id : null,
  );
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
    if (!scelto) {
      setErrore("Scegli il tutore a cui inviare il questionario.");
      return;
    }
    setInCorso(true);
    setErrore(null);
    try {
      const risposta = await fetch(endpointInvio, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destinatario: scelto }),
      });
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
              : "Scegli il tutore che lo compilerà."}{" "}
            Dopo l&apos;invio non potrai più modificarlo.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {!alPaziente && (
          <div
            role="radiogroup"
            aria-label="Tutore destinatario"
            className="flex flex-col gap-1"
          >
            {destinatari.map((destinatario) => (
              <label
                key={destinatario.id}
                className="flex min-h-11 items-center gap-3 text-base"
              >
                <input
                  type="radio"
                  name="destinatario-questionario"
                  className="size-5"
                  checked={scelto === destinatario.id}
                  onChange={() => setScelto(destinatario.id)}
                />
                {destinatario.cognome} {destinatario.nome}
              </label>
            ))}
          </div>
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
