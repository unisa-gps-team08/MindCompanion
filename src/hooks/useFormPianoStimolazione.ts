"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  validaParametriPiano,
  type ErroriParametriPiano,
  type PianoStimolazioneDettaglio,
} from "@/lib/pianoStimolazione";

type RispostaSalvataggioPiano = {
  piano?: PianoStimolazioneDettaglio;
  pianoSospeso?: boolean;
  errore?: string;
  campi?: ErroriParametriPiano;
};

type OpzioniFormPiano = {
  pazienteId: string;
  metodo: "POST" | "PUT";
  livelloIniziale?: number;
  numeroEserciziIniziale?: number;
  messaggioCampiNonValidi: string;
  messaggioErroreDefault: string;
  messaggioErroreRete: string;
  onAccessoNegato: (messaggio: string) => void;
  onSuccesso: (piano: PianoStimolazioneDettaglio) => void;
  onPianoSospeso?: () => void;
};

/**
 * Stato, validazione, focus sul primo campo errato e invio HTTP condivisi tra
 * CreaPianoStimolazioneForm (RF_MD_1, POST) e ModificaPianoStimolazioneForm (RF_MD_4, PUT).
 */
export function useFormPianoStimolazione({
  pazienteId,
  metodo,
  livelloIniziale,
  numeroEserciziIniziale,
  messaggioCampiNonValidi,
  messaggioErroreDefault,
  messaggioErroreRete,
  onAccessoNegato,
  onSuccesso,
  onPianoSospeso,
}: OpzioniFormPiano) {
  const router = useRouter();
  const [livello, setLivello] = useState<string>(
    livelloIniziale !== undefined ? String(livelloIniziale) : "",
  );
  const [numeroEsercizi, setNumeroEsercizi] = useState<string>(
    numeroEserciziIniziale !== undefined ? String(numeroEserciziIniziale) : "",
  );
  const [errori, setErrori] = useState<ErroriParametriPiano>({});
  const [messaggioErrore, setMessaggioErrore] = useState<string | null>(null);
  const [inCorso, setInCorso] = useState(false);
  const [tentativiFalliti, setTentativiFalliti] = useState(0);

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
      setMessaggioErrore(messaggioCampiNonValidi);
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
          method: metodo,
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
        .catch(() => ({}))) as RispostaSalvataggioPiano;

      if (risposta.status === 403) {
        onAccessoNegato(
          dati.errore ??
            "Accesso negato: il paziente non è associato al tuo profilo.",
        );
        return;
      }

      if (
        risposta.status === 409 &&
        dati.pianoSospeso === true &&
        onPianoSospeso
      ) {
        onPianoSospeso();
        return;
      }

      if (risposta.status === 400) {
        setErrori(dati.campi ?? {});
        setMessaggioErrore(dati.errore ?? messaggioCampiNonValidi);
        setTentativiFalliti((n) => n + 1);
        return;
      }

      if (!risposta.ok || !dati.piano) {
        setMessaggioErrore(dati.errore ?? messaggioErroreDefault);
        return;
      }

      onSuccesso(dati.piano);
    } catch {
      setMessaggioErrore(messaggioErroreRete);
    } finally {
      setInCorso(false);
    }
  }

  return {
    livello,
    numeroEsercizi,
    errori,
    messaggioErrore,
    inCorso,
    tentativiFalliti,
    selezionaLivello,
    aggiornaNumeroEsercizi,
    gestisciInvio,
  };
}

export type StatoFormPianoStimolazione = ReturnType<
  typeof useFormPianoStimolazione
>;
