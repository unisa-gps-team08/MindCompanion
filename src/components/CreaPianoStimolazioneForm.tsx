"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Avviso } from "@/components/Avviso";
import {
  CampoNumeroEsercizi,
  ConfermaPianoCreato,
  SelettoreLivelloDifficolta,
} from "@/components/CampiParametriPianoStimolazione";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  validaParametriPiano,
  type ErroriParametriPiano,
  type PianoStimolazioneDettaglio,
} from "@/lib/pianoStimolazione";
import type { PazienteAssociato } from "@/lib/validazioneRicercaPazienti";

type CreaPianoStimolazioneFormProps = {
  paziente: PazienteAssociato;
  percorsoScheda: string;
  onAccessoNegato: (messaggio: string) => void;
};

type RispostaCreazione = {
  piano?: PianoStimolazioneDettaglio;
  errore?: string;
  campi?: ErroriParametriPiano;
};

const MESSAGGIO_CAMPI_NON_VALIDI =
  "Compila correttamente tutti i parametri obbligatori prima di confermare.";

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
  const router = useRouter();
  const [livello, setLivello] = useState<string>("");
  const [numeroEsercizi, setNumeroEsercizi] = useState<string>("");
  const [errori, setErrori] = useState<ErroriParametriPiano>({});
  const [messaggioErrore, setMessaggioErrore] = useState<string | null>(null);
  const [inCorso, setInCorso] = useState(false);
  const [pianoCreato, setPianoCreato] =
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

  async function gestisciInvio(evento: FormEvent<HTMLFormElement>) {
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
        `/api/doctor/patients/${encodeURIComponent(paziente.id)}/stimulation-plan`,
        {
          method: "POST",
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
        .catch(() => ({}))) as RispostaCreazione;

      if (risposta.status === 403) {
        onAccessoNegato(
          dati.errore ??
            "Accesso negato: il paziente non è associato al tuo profilo.",
        );
        return;
      }

      if (risposta.status === 400) {
        setErrori(dati.campi ?? {});
        setMessaggioErrore(dati.errore ?? MESSAGGIO_CAMPI_NON_VALIDI);
        setTentativiFalliti((n) => n + 1);
        return;
      }

      if (!risposta.ok || !dati.piano) {
        // Flusso 9.e1: errore di salvataggio o conflitto 409, mantiene i valori nel modulo.
        setMessaggioErrore(
          dati.errore ??
            "Impossibile salvare il piano di stimolazione. Controlla la connessione e riprova.",
        );
        return;
      }

      setPianoCreato(dati.piano);
    } catch {
      // Flusso 9.e1: errore di rete, mantiene i valori inseriti per consentire un nuovo invio.
      setMessaggioErrore(
        "Errore di connessione durante il salvataggio. I valori inseriti sono stati conservati: riprova o annulla.",
      );
    } finally {
      setInCorso(false);
    }
  }

  if (pianoCreato) {
    return (
      <ConfermaPianoCreato
        piano={pianoCreato}
        percorsoScheda={percorsoScheda}
      />
    );
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={gestisciInvio}
      className="flex flex-col gap-5"
    >
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        Parametri del piano · Tutti i campi contrassegnati con * sono
        obbligatori
      </p>

      {messaggioErrore && <Avviso tipo="errore">{messaggioErrore}</Avviso>}

      <SelettoreLivelloDifficolta
        valore={livello}
        errore={errori.livelloDifficolta}
        disabilitato={inCorso}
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
          Annulla
        </Link>
        <Button
          type="submit"
          disabled={inCorso}
          className="h-11 px-5 text-base"
        >
          {inCorso ? "Salvataggio in corso..." : "Conferma"}
        </Button>
      </div>
    </form>
  );
}
