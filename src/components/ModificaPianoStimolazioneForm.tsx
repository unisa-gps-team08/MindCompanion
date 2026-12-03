"use client";

import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Avviso } from "@/components/Avviso";
import { CampiFormPianoStimolazione } from "@/components/CampiFormPianoStimolazione";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useFormPianoStimolazione } from "@/hooks/useFormPianoStimolazione";
import {
  formattaDataPiano,
  formattaLivelloPiano,
  type PianoStimolazioneDettaglio,
} from "@/lib/pianoStimolazione";

type ModificaPianoStimolazioneFormProps = {
  pazienteId: string;
  pianoIniziale: PianoStimolazioneDettaglio;
  percorsoScheda: string;
  onAccessoNegato: (messaggio: string) => void;
  onPianoSospeso: () => void;
};

/**
 * ModificaPianoStimolazioneForm (RF_MD_4, UC_MD_1 passi 8–10, SD_UC_MD_1):
 * precompila i parametri correnti del piano attivo, gestisce "Esci senza salvare" (9.a1–9.a2),
 * validazione inline (10.e1–10.e2), errore di connessione con conservazione dei valori (10.e3–10.e4),
 * conflitto 409 su piano sospeso e MessaggioConfermaDialog ("Piano aggiornato correttamente").
 */
export function ModificaPianoStimolazioneForm({
  pazienteId,
  pianoIniziale,
  percorsoScheda,
  onAccessoNegato,
  onPianoSospeso,
}: ModificaPianoStimolazioneFormProps) {
  const router = useRouter();
  const [pianoAggiornato, setPianoAggiornato] =
    useState<PianoStimolazioneDettaglio | null>(null);

  const form = useFormPianoStimolazione({
    pazienteId,
    metodo: "PUT",
    livelloIniziale: pianoIniziale.livelloDifficolta,
    numeroEserciziIniziale: pianoIniziale.numeroEsercizi,
    messaggioCampiNonValidi:
      "Compila correttamente tutti i parametri obbligatori prima di salvare.",
    messaggioErroreDefault:
      "Errore di connessione: salvataggio fallito, piano invariato.",
    messaggioErroreRete:
      "Errore di connessione: salvataggio fallito, piano invariato.",
    onAccessoNegato,
    onSuccesso: setPianoAggiornato,
    onPianoSospeso,
  });

  return (
    <>
      <CampiFormPianoStimolazione
        form={form}
        intestazione={
          <Avviso tipo="informazione">
            I nuovi parametri entreranno in vigore dalla prossima sessione;
            un&apos;eventuale sessione già in corso terminerà con i parametri
            precedenti.
          </Avviso>
        }
        etichettaLivello="1. Livello di difficoltà"
        percorsoAnnulla={percorsoScheda}
        etichettaAnnulla="Esci senza salvare"
        etichettaInvia="Salva"
        etichettaInvioInCorso="Salvataggio in corso…"
      />

      <AlertDialog
        open={pianoAggiornato !== null}
        onOpenChange={(aperto) => {
          if (!aperto && pianoAggiornato) router.push(percorsoScheda);
        }}
      >
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-success/10 text-success">
              <CheckCircle2 aria-hidden="true" className="size-5" />
            </AlertDialogMedia>
            <AlertDialogTitle className="text-lg text-primary">
              Piano aggiornato correttamente
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pianoAggiornato && (
                <>
                  Nuovo livello:{" "}
                  <strong>
                    {formattaLivelloPiano(pianoAggiornato.livelloDifficolta)}
                  </strong>{" "}
                  · Esercizi per sessione:{" "}
                  <strong>{pianoAggiornato.numeroEsercizi}</strong>
                  {pianoAggiornato.dataUltimaRevisione && (
                    <>
                      {" "}
                      · Ultima revisione:{" "}
                      <strong>
                        {formattaDataPiano(pianoAggiornato.dataUltimaRevisione)}
                      </strong>
                    </>
                  )}
                  . Il paziente svolgerà le prossime sessioni con il piano
                  aggiornato.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction
              type="button"
              onClick={() => router.push(percorsoScheda)}
            >
              OK
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
