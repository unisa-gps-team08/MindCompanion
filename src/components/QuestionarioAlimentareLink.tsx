"use client";

import Link from "next/link";
import { ClipboardListIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import type { RiepilogoQuestionario } from "@/lib/questionario";
import { cn } from "@/lib/utils";

// Collegamento "Compila questionario alimentare" della home del paziente (RF_PZ_4, passo 2):
// compare solo se il nutrizionista gli ha inviato un questionario da compilare. Senza
// questionario, o se la richiesta non riesce, non mostra nulla e nessun errore (TC_PZ_4.1).
export function QuestionarioAlimentareLink({ className }: { className?: string }) {
  const [questionarioId, setQuestionarioId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function carica() {
      try {
        const risposta = await fetch("/api/patient/questionnaires?tipo=QUESTIONARIO_ALIMENTARE", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!risposta.ok) return;
        const dati = (await risposta.json().catch(() => null)) as { questionari?: RiepilogoQuestionario[] } | null;
        setQuestionarioId(dati?.questionari?.[0]?.id ?? null);
      } catch {
        // Errore di rete o richiesta annullata: il collegamento resta nascosto.
      }
    }
    void carica();
    return () => controller.abort();
  }, []);

  if (!questionarioId) return null;

  return (
    <Link href={`/paziente/questionario-alimentare/${encodeURIComponent(questionarioId)}`} className={cn(buttonVariants({ variant: "outline" }), className)}>
      <ClipboardListIcon aria-hidden="true" className="size-6 text-primary" />
      Compila questionario alimentare
    </Link>
  );
}
