"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Avviso } from "@/components/Avviso";
import {
  CampoNumeroEsercizi,
  SelettoreLivelloDifficolta,
} from "@/components/CampiParametriPianoStimolazione";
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
import { Button, buttonVariants } from "@/components/ui/button";
import {
  formattaDataPiano,
  formattaLivelloPiano,
  validaParametriPiano,
  type ErroriParametriPiano,
  type PianoStimolazioneDettaglio,
} from "@/lib/pianoStimolazione";

type ModificaPianoStimolazioneFormProps = {
  pazienteId: string;
  pianoIniziale: PianoStimolazioneDettaglio;
  percorsoScheda: string;
  onAccessoNegato: (messaggio: string) => void;
  onPianoSospeso: () => void;
};

type RispostaRevisione = {
  piano?: PianoStimolazioneDettaglio;
  pianoSospeso?: boolean;
  errore?: string;
  campi?: ErroriParametriPiano;
};

const MESSAGGIO_CAMPI_NON_VALIDI =
  "Compila correttamente tutti i parametri obbligatori prima di salvare.";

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
  const [livello, setLivello] = useState<string>(
    String(pianoIniziale.livelloDifficolta),
  );
  const [numeroEsercizi, setNumeroEsercizi] = useState<string>(
    String(pianoIniziale.numeroEsercizi),
  );
  const [errori, setErrori] = useState<ErroriParametriPiano>({});
  const [messaggioErrore, setMessaggioErrore] = useState<string | null>(null);
  const [inCorso, setInCorso] = useState(false);
  const [pianoAggiornato, setPianoAggiornato] =
    useState<PianoStimolazioneDettaglio | null>(null);
  const [tentativiFalliti, setTentativiFalliti] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (tentativiFalliti === 0) return;
    formRef.current
      ?.querySelector<HTMLElement>(
        '[aria-invalid="true"], [data-errore-campo="true"]',
      )
      ?.focus();
  }, [tentativiFalliti]);

  function selezionaLivello(valore: number) {
    setLivello(String(valore));
    if (errori.livelloDifficolta) {
      setErrori((prec) => ({ ...prec, livelloDifficolta: undefined }));
    }
  }

  function aggiornaNumeroEsercizi(valore: string) {
    setNumeroEsercizi(valore);
    if (errori.numeroEsercizi) {
      setErrori((prec) => ({ ...prec, numeroEsercizi: undefined }));
    }
  }

  async function gestisciSalvataggio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (inCorso) return;

    const esito = validaParametriPiano({
      livelloDifficolta: livello,
      numeroEsercizi,
    });
    if (!esito.valido) {
      setErrori(esito.errori);
      setMessaggioErrore(MESSAGGIO_CAMPI_NON_VALIDI);
      setTentativiFalliti((n) => n + 1);
      return;
    }

    setInCorso(true);
    setErrori({});
    setMessaggioErrore(null);

    try {
      const risposta = await fetch(
        `/api/doctor/patients/${encodeURIComponent(pazienteId)}/stimulation-plan`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(esito.valori),
          cache: "no-store",
        },
      );

      if (risposta.status === 401) {
        router.replace("/login");
        return;
      }

      const dati = (await risposta
        .json()
        .catch(() => ({}))) as RispostaRevisione;

      if (risposta.status === 403) {
        onAccessoNegato(
          dati.errore ??
            "Accesso negato: il paziente non è associato al tuo profilo.",
        );
        return;
      }

      if (risposta.status === 409 && dati.pianoSospeso === true) {
        onPianoSospeso();
        return;
      }

      if (risposta.status === 400) {
        setErrori(dati.campi ?? {});
        setMessaggioErrore(dati.errore ?? MESSAGGIO_CAMPI_NON_VALIDI);
        setTentativiFalliti((n) => n + 1);
        return;
      }

      if (!risposta.ok || !dati.piano) {
        setMessaggioErrore(
          dati.errore ??
            "Errore di connessione: salvataggio fallito, piano invariato.",
        );
        return;
      }

      setPianoAggiornato(dati.piano);
    } catch {
      setMessaggioErrore(
        "Errore di connessione: salvataggio fallito, piano invariato.",
      );
    } finally {
      setInCorso(false);
    }
  }

  return (
    <>
      <form
        ref={formRef}
        noValidate
        onSubmit={gestisciSalvataggio}
        className="flex flex-col gap-5"
      >
        <Avviso tipo="informazione">
          I nuovi parametri entreranno in vigore dalla prossima sessione;
          un&apos;eventuale sessione già in corso terminerà con i parametri
          precedenti.
        </Avviso>

        {messaggioErrore && <Avviso tipo="errore">{messaggioErrore}</Avviso>}

        <SelettoreLivelloDifficolta
          valore={livello}
          errore={errori.livelloDifficolta}
          disabilitato={inCorso}
          etichetta="1. Livello di difficoltà"
          onSeleziona={selezionaLivello}
        />

        <CampoNumeroEsercizi
          valore={numeroEsercizi}
          errore={errori.numeroEsercizi}
          disabilitato={inCorso}
          onCambia={aggiornaNumeroEsercizi}
        />

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <Link
            href={percorsoScheda}
            className={buttonVariants({
              variant: "outline",
              className: "h-11 px-5 text-base",
            })}
          >
            Esci senza salvare
          </Link>
          <Button
            type="submit"
            disabled={inCorso}
            className="h-11 px-5 text-base"
          >
            {inCorso ? "Salvataggio in corso…" : "Salva"}
          </Button>
        </div>
      </form>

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
