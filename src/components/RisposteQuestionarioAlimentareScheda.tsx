"use client";

import { useEffect, useId, useState } from "react";
import { Avviso } from "@/components/Avviso";
import { RisposteQuestionario } from "@/components/RisposteQuestionario";
import { ultimoCompletato } from "@/components/RiepilogoQuestionariPaziente";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { RiepilogoQuestionario } from "@/lib/questionario";

type Stato =
  | { fase: "caricamento" }
  | { fase: "nascosto" }
  | { fase: "errore" }
  | { fase: "pronto"; questionarioId: string | null };

// Risposte definitive del questionario alimentare nella scheda del paziente (UC_NT_1 passo 4,
// RF_NT_2): quelle dell'ultimo questionario completato. Se non ce n'è uno segnala l'assenza
// (4.a1); se il caricamento non riesce mostra un avviso con "Riprova" (4.e1, 4.e2). In entrambi
// i casi il pulsante "Crea piano alimentare" della scheda resta disponibile. Se il paziente non è
// associato l'API risponde 403 e il riquadro non compare.
export function RisposteQuestionarioAlimentareScheda({
  pazienteId,
}: {
  pazienteId: string;
}) {
  const idTitolo = useId();
  const [stato, setStato] = useState<Stato>({ fase: "caricamento" });
  const [tentativo, setTentativo] = useState(0);
  const endpointApi = `/api/nutritionist/patients/${encodeURIComponent(pazienteId)}/questionnaires`;

  useEffect(() => {
    const controller = new AbortController();
    fetch(endpointApi, { cache: "no-store", signal: controller.signal })
      .then(async (risposta) => {
        if (risposta.status === 401 || risposta.status === 403) {
          setStato({ fase: "nascosto" });
          return;
        }
        const dati = (await risposta.json().catch(() => ({}))) as {
          questionari?: RiepilogoQuestionario[];
        };
        setStato(
          risposta.ok && Array.isArray(dati.questionari)
            ? { fase: "pronto", questionarioId: ultimoCompletato(dati.questionari) }
            : { fase: "errore" },
        );
      })
      .catch((errore: unknown) => {
        if (!(errore instanceof DOMException && errore.name === "AbortError"))
          setStato({ fase: "errore" });
      });
    return () => controller.abort();
  }, [endpointApi, tentativo]);

  if (stato.fase === "nascosto") return null;

  return (
    <section
      aria-labelledby={idTitolo}
      className="mx-auto flex w-full max-w-5xl flex-col gap-4"
    >
      <h2 id={idTitolo} className="text-lg font-semibold">
        Risposte al questionario alimentare
      </h2>
      {stato.fase === "caricamento" && (
        <Skeleton className="h-24 w-full rounded-xl" />
      )}
      {stato.fase === "errore" && (
        <Avviso
          tipo="errore"
          azione={
            <Button
              variant="outline"
              onClick={() => {
                setStato({ fase: "caricamento" });
                setTentativo((n) => n + 1);
              }}
            >
              Riprova
            </Button>
          }
        >
          Le risposte al questionario alimentare sono temporaneamente non
          disponibili. Puoi riprovare o procedere con la compilazione manuale
          del piano alimentare.
        </Avviso>
      )}
      {stato.fase === "pronto" && stato.questionarioId === null && (
        <Avviso tipo="informazione">
          Non ci sono risposte definitive al questionario alimentare: il
          questionario è assente o ancora da completare. Puoi comunque creare
          il piano alimentare del paziente.
        </Avviso>
      )}
      {stato.fase === "pronto" && stato.questionarioId !== null && (
        <RisposteQuestionario
          endpointApi={`${endpointApi}/${encodeURIComponent(stato.questionarioId)}`}
        />
      )}
    </section>
  );
}
