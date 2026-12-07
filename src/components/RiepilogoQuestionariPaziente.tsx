"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { ClipboardList, Eye, Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ETICHETTE_STATO_QUESTIONARIO,
  STATI_QUESTIONARIO,
  type RiepilogoQuestionario,
} from "@/lib/questionario";

type Conteggi = Record<(typeof STATI_QUESTIONARIO)[number], number>;
type Riepilogo = { conteggi: Conteggi; ultimoCompletato: string | null };

function contaPerStato(
  questionari: readonly RiepilogoQuestionario[],
): Conteggi {
  const conteggi: Conteggi = { CREATO: 0, DA_COMPLETARE: 0, COMPLETATO: 0 };
  for (const questionario of questionari) conteggi[questionario.stato]++;
  return conteggi;
}

// Il questionario completato più di recente: quello che medico e nutrizionista consultano dalla
// scheda (RF_MD_8, RF_NT_2).
export function ultimoCompletato(
  questionari: readonly RiepilogoQuestionario[],
): string | null {
  let ultimo: RiepilogoQuestionario | null = null;
  for (const questionario of questionari) {
    if (questionario.stato !== "COMPLETATO" || !questionario.dataCompletamento)
      continue;
    if (
      !ultimo?.dataCompletamento ||
      questionario.dataCompletamento > ultimo.dataCompletamento
    )
      ultimo = questionario;
  }
  return ultimo?.id ?? null;
}

type RiepilogoQuestionariPazienteProps = {
  /** Endpoint dei questionari del paziente, es. /api/doctor/patients/{id}/questionnaires. */
  endpointApi: string;
  /** Pagina dei questionari del paziente: la creazione è in {percorsoQuestionari}/nuovo. */
  percorsoQuestionari: string;
  titolo: string;
  etichettaCrea: string;
  /** Se c'è un questionario completato, propone le sue risposte in {percorsoQuestionari}/{id} (RF_MD_8). */
  consultaRisposte?: boolean;
};

// Riquadro dei questionari nella scheda del paziente, comune al questionario informativo (RF_MD_7,
// RF_MD_9) e a quello alimentare (RF_NT_3): pulsante di creazione e numero di questionari per
// stato, aggiornato a ogni apertura della scheda. Se il paziente non è associato l'API risponde
// 403 e il riquadro non compare.
export function RiepilogoQuestionariPaziente({
  endpointApi,
  percorsoQuestionari,
  titolo,
  etichettaCrea,
  consultaRisposte = false,
}: RiepilogoQuestionariPazienteProps) {
  const idTitolo = useId();
  const [riepilogo, setRiepilogo] = useState<Riepilogo | null | undefined>(
    undefined,
  );

  useEffect(() => {
    const controller = new AbortController();
    fetch(endpointApi, { cache: "no-store", signal: controller.signal })
      .then(async (risposta) => {
        const dati = (await risposta.json().catch(() => ({}))) as {
          questionari?: RiepilogoQuestionario[];
        };
        setRiepilogo(
          risposta.ok && Array.isArray(dati.questionari)
            ? {
                conteggi: contaPerStato(dati.questionari),
                ultimoCompletato: ultimoCompletato(dati.questionari),
              }
            : null,
        );
      })
      .catch((errore: unknown) => {
        if (!(errore instanceof DOMException && errore.name === "AbortError"))
          setRiepilogo(null);
      });
    return () => controller.abort();
  }, [endpointApi]);

  if (riepilogo === null) return null;

  return (
    <section
      aria-labelledby={idTitolo}
      className="mx-auto flex w-full max-w-5xl flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs"
    >
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
          <ClipboardList aria-hidden="true" className="size-5" />
        </div>
        <div className="flex flex-col gap-1">
          <h2 id={idTitolo} className="text-base font-semibold">
            {titolo}
          </h2>
          <p className="text-sm text-muted-foreground">
            Crea il questionario, invialo al tutore o al paziente e seguine lo
            stato.
          </p>
        </div>
      </div>

      {riepilogo === undefined ? (
        <Skeleton className="h-8 w-full rounded-lg" />
      ) : (
        <ul aria-label="Stato dei questionari" className="flex flex-wrap gap-2">
          {STATI_QUESTIONARIO.map((stato) => (
            <li
              key={stato}
              className="rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground"
            >
              {ETICHETTE_STATO_QUESTIONARIO[stato]}: {riepilogo.conteggi[stato]}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap gap-3">
        <Link
          href={`${percorsoQuestionari}/nuovo`}
          className={buttonVariants({ className: "h-11 px-4 text-base" })}
        >
          <Plus aria-hidden="true" />
          {etichettaCrea}
        </Link>
        <Link
          href={percorsoQuestionari}
          className={buttonVariants({
            variant: "outline",
            className: "h-11 px-4 text-base",
          })}
        >
          Vedi e invia i questionari
        </Link>
        {consultaRisposte && riepilogo?.ultimoCompletato && (
          <Link
            href={`${percorsoQuestionari}/${encodeURIComponent(riepilogo.ultimoCompletato)}`}
            className={buttonVariants({
              variant: "outline",
              className: "h-11 px-4 text-base",
            })}
          >
            <Eye aria-hidden="true" />
            Consulta l&apos;ultimo questionario compilato
          </Link>
        )}
      </div>
    </section>
  );
}
