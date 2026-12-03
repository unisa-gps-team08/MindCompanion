"use client";

import { CheckCircle2Icon, LightbulbIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ETICHETTE_AREA_COGNITIVA,
  formattaLivello,
  type AreaCognitiva,
  type EsercizioSanitizzato,
  type LivelloAiutoSessione,
  type LivelloDifficolta,
} from "@/lib/sessioneStimolazione";
import { cn } from "@/lib/utils";

const ETICHETTA_TENTATIVO: Readonly<Record<LivelloAiutoSessione, string>> = {
  0: "",
  1: " — Secondo tentativo",
  2: " — Terzo tentativo",
};

const TIPI_STIMOLO_SPAZIATO = new Set([
  "CONFRONTO_CODICI",
  "CONTA_SIMBOLI",
  "SEQUENZA_CIFRE",
]);

type BarraStatoSessioneProps = {
  indice: number;
  totale: number;
  area: AreaCognitiva;
  livelloDifficolta: LivelloDifficolta;
  mostraBarra?: boolean;
};

/** Intestazione condivisa con avanzamento, area cognitiva e livello (UI_PZ_1 fig_60). */
export function BarraStatoSessione({
  indice,
  totale,
  area,
  livelloDifficolta,
  mostraBarra = true,
}: BarraStatoSessioneProps) {
  const percentuale =
    totale > 0 ? Math.round(((indice + 1) / totale) * 100) : 0;

  return (
    <div className="flex flex-col gap-3 rounded-2xl border-2 border-border bg-card p-5 shadow-xs">
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <p className="text-lg font-medium text-primary">Avanzamento</p>
          <p className="text-xl font-bold text-foreground">
            Esercizio {indice + 1} di {totale}
          </p>
        </div>
        <div>
          <p className="text-lg font-medium text-primary">Area cognitiva</p>
          <p className="text-xl font-bold text-foreground">
            {ETICHETTE_AREA_COGNITIVA[area]}
          </p>
        </div>
        <div>
          <p className="text-lg font-medium text-primary">Livello</p>
          <p className="text-xl font-bold text-foreground">
            {formattaLivello(livelloDifficolta)}
          </p>
        </div>
      </div>
      {mostraBarra && (
        <div
          role="progressbar"
          aria-label="Avanzamento della sessione"
          aria-valuemin={1}
          aria-valuemax={totale}
          aria-valuenow={indice + 1}
          className="h-3 w-full overflow-hidden rounded-full bg-secondary"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${percentuale}%` }}
          />
        </div>
      )}
    </div>
  );
}

type SchedaEsercizioProps = {
  esercizio: EsercizioSanitizzato;
  indice: number;
  totale: number;
  rispostaSelezionata: string | null;
  onSelezionaRisposta: (valore: string) => void;
  onConferma: () => void;
  onRichiediUscita: () => void;
  inInvio: boolean;
  disabilitato: boolean;
};

// Presenta il singolo esercizio (UI_PZ_1 fig_60-61): avanzamento, aiuto progressivo, opzioni >= 18px e "Conferma".
export function SchedaEsercizio({
  esercizio,
  indice,
  totale,
  rispostaSelezionata,
  onSelezionaRisposta,
  onConferma,
  onRichiediUscita,
  inInvio,
  disabilitato,
}: SchedaEsercizioProps) {
  return (
    <div className="flex flex-col gap-6">
      <BarraStatoSessione
        indice={indice}
        totale={totale}
        area={esercizio.area}
        livelloDifficolta={esercizio.livelloDifficolta}
      />

      {esercizio.aiuti.length > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col gap-2 rounded-2xl border-2 border-dashed border-primary bg-secondary p-5 text-lg text-foreground"
        >
          {esercizio.aiuti.map((testoAiuto, posizione) => (
            <div key={`${posizione}-${testoAiuto}`} className="flex gap-3">
              <LightbulbIcon
                aria-hidden="true"
                className="mt-1 size-6 shrink-0 text-primary"
              />
              <p className="leading-relaxed">
                <span className="font-bold text-primary">
                  Suggerimento (Aiuto {posizione + 1} di 2):
                </span>{" "}
                {testoAiuto}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-5 rounded-2xl border-2 border-border bg-card p-6 shadow-xs md:p-8">
        <p className="text-lg font-bold tracking-wide text-primary uppercase">
          Domanda {indice + 1}
          {ETICHETTA_TENTATIVO[esercizio.livelloAiuto]}
        </p>

        <h2 className="text-2xl leading-snug font-bold text-foreground">
          {esercizio.quesito}
        </h2>

        {esercizio.stimolo && (
          <div
            className={cn(
              "rounded-xl border-2 border-primary/25 bg-secondary px-5 py-4 text-center text-2xl font-bold text-foreground",
              TIPI_STIMOLO_SPAZIATO.has(esercizio.tipo) && "tracking-widest",
            )}
          >
            {esercizio.stimolo}
          </div>
        )}

        <div
          role="radiogroup"
          aria-label={esercizio.quesito}
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          {esercizio.opzioniRisposta.map((opzione, posizione) => {
            const selezionata = rispostaSelezionata === opzione;
            return (
              <button
                key={`${posizione}-${opzione}`}
                type="button"
                role="radio"
                aria-checked={selezionata}
                disabled={inInvio || disabilitato}
                onClick={() => onSelezionaRisposta(opzione)}
                className={cn(
                  "flex min-h-16 items-center gap-3 rounded-xl border-2 px-5 py-4 text-left text-xl font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60",
                  selezionata
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-input bg-card text-foreground hover:border-primary hover:bg-secondary",
                )}
              >
                <span className="shrink-0 font-bold">{posizione + 1}.</span>
                <span className="min-w-0 wrap-break-word">{opzione}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={onRichiediUscita}
          disabled={inInvio}
          className="h-14 px-6 text-lg font-semibold text-foreground"
        >
          Esci
        </Button>

        <Button
          type="button"
          onClick={onConferma}
          disabled={disabilitato || inInvio || rispostaSelezionata === null}
          className="h-14 px-8 text-xl font-semibold shadow-sm"
        >
          {inInvio ? "Verifica in corso…" : "Conferma"}
        </Button>
      </div>
    </div>
  );
}

// Schermata finale della sequenza (UI_PZ_1 fig_62): una sola azione principale ("Concludi sessione").
export function CardSequenzaCompletata({
  totale,
  inCorso,
  onConcludi,
}: {
  totale: number;
  inCorso: boolean;
  onConcludi: () => void;
}) {
  return (
    <div className="flex flex-col gap-6 rounded-2xl border-2 border-primary/40 bg-card p-6 shadow-xs md:flex-row md:items-center md:justify-between md:p-8">
      <div className="flex items-start gap-4">
        <CheckCircle2Icon
          aria-hidden="true"
          className="mt-1 size-8 shrink-0 text-success"
        />
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold text-primary">
            Sequenza completata ({totale} di {totale})
          </h2>
          <p className="text-lg leading-relaxed text-foreground">
            Premi il pulsante per salvare i risultati.
          </p>
        </div>
      </div>

      <Button
        type="button"
        onClick={onConcludi}
        disabled={inCorso}
        className="h-14 shrink-0 px-8 text-xl font-semibold shadow-sm"
      >
        {inCorso ? "Salvataggio…" : "Concludi sessione"}
      </Button>
    </div>
  );
}
