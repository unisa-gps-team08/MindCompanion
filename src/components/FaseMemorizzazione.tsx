"use client";

import { useEffect, useRef, useState } from "react";
import { BarraStatoSessione } from "@/components/SchedaEsercizio";
import { Button } from "@/components/ui/button";
import type {
  AreaCognitiva,
  LivelloDifficolta,
  MemorizzazioneEsercizio,
} from "@/lib/sessioneStimolazione";

type FaseMemorizzazioneProps = {
  memorizzazione: MemorizzazioneEsercizio;
  indice: number;
  totale: number;
  area: AreaCognitiva;
  livelloDifficolta: LivelloDifficolta;
  onCompletata: () => void;
  onRichiediUscita: () => void;
};

// Fase iniziale per esercizi MEMORIA: mostra gli elementi per i secondi indicati, poi li nasconde.
export function FaseMemorizzazione({
  memorizzazione,
  indice,
  totale,
  area,
  livelloDifficolta,
  onCompletata,
  onRichiediUscita,
}: FaseMemorizzazioneProps) {
  const [secondiRimasti, setSecondiRimasti] = useState(memorizzazione.secondi);
  const onCompletataRef = useRef(onCompletata);

  useEffect(() => {
    onCompletataRef.current = onCompletata;
  });

  useEffect(() => {
    if (secondiRimasti <= 0) {
      onCompletataRef.current();
      return;
    }

    const timer = window.setTimeout(() => {
      setSecondiRimasti((precedente) => Math.max(0, precedente - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [secondiRimasti]);

  const percentualeTempo =
    memorizzazione.secondi > 0
      ? Math.round((secondiRimasti / memorizzazione.secondi) * 100)
      : 0;

  return (
    <div className="flex flex-col gap-6">
      <BarraStatoSessione
        indice={indice}
        totale={totale}
        area={area}
        livelloDifficolta={livelloDifficolta}
        mostraBarra={false}
      />

      <div className="flex flex-col gap-5 rounded-2xl border-2 border-primary/40 bg-card p-6 shadow-xs md:p-8">
        <div className="flex flex-col gap-3">
          <h2 className="text-2xl font-bold text-primary">
            Osserva con calma questi elementi per ricordarli.
          </h2>
          <p role="status" className="text-xl font-semibold text-foreground">
            Tempo rimasto: {secondiRimasti}{" "}
            {secondiRimasti === 1 ? "secondo" : "secondi"}
          </p>
          <div
            role="progressbar"
            aria-label="Tempo di osservazione"
            aria-valuemin={0}
            aria-valuemax={memorizzazione.secondi}
            aria-valuenow={secondiRimasti}
            className="h-3 w-full overflow-hidden rounded-full bg-secondary"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${percentualeTempo}%` }}
            />
          </div>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2">
          {memorizzazione.elementi.map((elemento, posizione) => (
            <li
              key={`${posizione}-${elemento}`}
              className="rounded-xl border-2 border-primary/30 bg-secondary px-5 py-4 text-center text-2xl font-bold text-foreground"
            >
              {elemento}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex justify-start">
        <Button
          type="button"
          variant="outline"
          onClick={onRichiediUscita}
          className="h-14 px-6 text-lg font-semibold text-foreground"
        >
          Esci
        </Button>
      </div>
    </div>
  );
}
