"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ClipboardList, Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ETICHETTE_STATO_QUESTIONARIO,
  STATI_QUESTIONARIO,
  type RiepilogoQuestionario,
} from "@/lib/questionario";

type Conteggi = Record<(typeof STATI_QUESTIONARIO)[number], number>;

function contaPerStato(
  questionari: readonly RiepilogoQuestionario[],
): Conteggi {
  const conteggi: Conteggi = { CREATO: 0, DA_COMPLETARE: 0, COMPLETATO: 0 };
  for (const questionario of questionari) conteggi[questionario.stato]++;
  return conteggi;
}

// Riquadro dei questionari informativi nella scheda del paziente (RF_MD_7, RF_MD_9): pulsante
// "Crea questionario informativo" e stato dei questionari, aggiornato a ogni apertura della scheda.
// Se il paziente non è associato l'API risponde 403 e il riquadro non compare.
export function RiepilogoQuestionariInformativi({
  pazienteId,
}: {
  pazienteId: string;
}) {
  const id = encodeURIComponent(pazienteId);
  const [conteggi, setConteggi] = useState<Conteggi | null | undefined>(
    undefined,
  );

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/doctor/patients/${id}/questionnaires`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (risposta) => {
        const dati = (await risposta.json().catch(() => ({}))) as {
          questionari?: RiepilogoQuestionario[];
        };
        setConteggi(
          risposta.ok && Array.isArray(dati.questionari)
            ? contaPerStato(dati.questionari)
            : null,
        );
      })
      .catch((errore: unknown) => {
        if (!(errore instanceof DOMException && errore.name === "AbortError"))
          setConteggi(null);
      });
    return () => controller.abort();
  }, [id]);

  if (conteggi === null) return null;

  return (
    <section
      aria-labelledby="titolo-questionari-informativi"
      className="mx-auto flex w-full max-w-5xl flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs"
    >
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
          <ClipboardList aria-hidden="true" className="size-5" />
        </div>
        <div className="flex flex-col gap-1">
          <h2
            id="titolo-questionari-informativi"
            className="text-base font-semibold"
          >
            Questionari informativi
          </h2>
          <p className="text-sm text-muted-foreground">
            Crea il questionario, invialo al tutore o al paziente e seguine lo
            stato.
          </p>
        </div>
      </div>

      {conteggi === undefined ? (
        <Skeleton className="h-8 w-full rounded-lg" />
      ) : (
        <ul aria-label="Stato dei questionari" className="flex flex-wrap gap-2">
          {STATI_QUESTIONARIO.map((stato) => (
            <li
              key={stato}
              className="rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground"
            >
              {ETICHETTE_STATO_QUESTIONARIO[stato]}: {conteggi[stato]}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap gap-3">
        <Link
          href={`/medico/pazienti/${id}/questionari/nuovo`}
          className={buttonVariants({ className: "h-11 px-4 text-base" })}
        >
          <Plus aria-hidden="true" />
          Crea questionario informativo
        </Link>
        <Link
          href={`/medico/pazienti/${id}/questionari`}
          className={buttonVariants({
            variant: "outline",
            className: "h-11 px-4 text-base",
          })}
        >
          Vedi e invia i questionari
        </Link>
      </div>
    </section>
  );
}
