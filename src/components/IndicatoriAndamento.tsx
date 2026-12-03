import type { ComponentType, SVGProps } from "react";
import { Award, CalendarClock, CheckCircle2, Gauge } from "lucide-react";
import {
  formattaFrequenzaSettimanale,
  formattaLivelloDifficolta,
  type AndamentoPaziente,
} from "@/lib/andamento";
import type { PianoStimolazioneDettaglio } from "@/lib/pianoStimolazione";

type IndicatoriAndamentoProps = {
  andamento: AndamentoPaziente;
  piano: PianoStimolazioneDettaglio | null;
};

type SchedaIndicatore = {
  etichetta: string;
  valore: string;
  nota?: string;
  icona: ComponentType<SVGProps<SVGSVGElement>>;
};

/**
 * Quattro indicatori di sintesi del mockup UI_MD_1 (RF_MD_2, RF_TT_2):
 * sessioni svolte, punteggio medio, frequenza settimanale e livello di difficoltà.
 */
export function IndicatoriAndamento({
  andamento,
  piano,
}: IndicatoriAndamentoProps) {
  const livelloMostrato = piano?.livelloDifficolta ?? andamento.livelloAttuale;

  const indicatori: readonly SchedaIndicatore[] = [
    {
      etichetta: "Sessioni svolte",
      valore: String(andamento.numeroSessioniCompletate),
      nota: "Sessioni completate",
      icona: CheckCircle2,
    },
    {
      etichetta: "Punteggio medio",
      valore:
        andamento.punteggioMedio !== null
          ? `${andamento.punteggioMedio}%`
          : "—",
      nota:
        andamento.punteggioMedio !== null
          ? "Media sessioni completate"
          : "Nessun punteggio registrato",
      icona: Award,
    },
    {
      etichetta: "Frequenza",
      valore: formattaFrequenzaSettimanale(andamento.frequenzaSettimanale),
      nota: "Media ultime 4 settimane",
      icona: CalendarClock,
    },
    {
      etichetta: "Livello di difficoltà",
      valore: formattaLivelloDifficolta(livelloMostrato),
      nota: piano ? "Dal piano assegnato" : "Dall'ultima sessione",
      icona: Gauge,
    },
  ];

  return (
    <section aria-label="Indicatori di andamento">
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {indicatori.map((indicatore) => {
          const Icona = indicatore.icona;
          return (
            <div
              key={indicatore.etichetta}
              className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {indicatore.etichetta}
                </dt>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                  <Icona aria-hidden="true" className="size-4" />
                </span>
              </div>
              <div>
                <dd className="text-2xl font-bold tracking-tight text-foreground">
                  {indicatore.valore}
                </dd>
                {indicatore.nota && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {indicatore.nota}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
