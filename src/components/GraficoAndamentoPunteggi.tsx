import {
  formattaDataSessione,
  type PuntoSerieAndamento,
} from "@/lib/andamento";

type GraficoAndamentoPunteggiProps = {
  serieStorica: readonly PuntoSerieAndamento[];
};

const LARGHEZZA = 640;
const ALTEZZA = 210;
const MARGINE = { alto: 20, destra: 24, basso: 36, sinistra: 44 };
const TACCHE_Y = [0, 25, 50, 75, 100] as const;

function calcolaCoordinataX(indice: number, totale: number): number {
  const areaInterna = LARGHEZZA - MARGINE.sinistra - MARGINE.destra;
  if (totale <= 1) return MARGINE.sinistra + areaInterna / 2;
  return MARGINE.sinistra + (indice / (totale - 1)) * areaInterna;
}

function calcolaCoordinataY(punteggio: number): number {
  const limitato = Math.min(100, Math.max(0, punteggio));
  const areaInterna = ALTEZZA - MARGINE.alto - MARGINE.basso;
  return MARGINE.alto + areaInterna - (limitato / 100) * areaInterna;
}

/**
 * Grafico SVG leggero della serie storica dei punteggi (0–100%) senza dipendenze esterne.
 * Mostrato quando esistono almeno 2 sessioni completate per leggere l'evoluzione nel tempo.
 */
export function GraficoAndamentoPunteggi({
  serieStorica,
}: GraficoAndamentoPunteggiProps) {
  if (serieStorica.length < 2) return null;

  const punti = serieStorica.map((punto, indice) => ({
    ...punto,
    x: calcolaCoordinataX(indice, serieStorica.length),
    y: calcolaCoordinataY(punto.punteggio),
    dataBreve: formattaDataSessione(punto.data).slice(0, 5),
  }));

  const percorsoLinea = punti
    .map((punto, indice) => `${indice === 0 ? "M" : "L"} ${punto.x} ${punto.y}`)
    .join(" ");

  const passoEtichette = Math.max(1, Math.ceil(punti.length / 7));

  return (
    <section
      aria-labelledby="titolo-grafico-andamento"
      className="rounded-xl border border-border bg-card p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="titolo-grafico-andamento" className="text-lg font-semibold">
          Andamento dei punteggi nel tempo
        </h2>
        <span className="text-xs text-muted-foreground">
          Ultime {serieStorica.length} sessioni completate
        </span>
      </div>

      <div className="mt-4 w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${LARGHEZZA} ${ALTEZZA}`}
          role="img"
          aria-label={`Grafico dei punteggi delle ${serieStorica.length} sessioni completate, dal ${formattaDataSessione(serieStorica[0].data)} al ${formattaDataSessione(serieStorica[serieStorica.length - 1].data)}`}
          className="h-auto w-full min-w-[420px]"
        >
          {TACCHE_Y.map((valore) => {
            const y = calcolaCoordinataY(valore);
            return (
              <g key={valore}>
                <line
                  x1={MARGINE.sinistra}
                  y1={y}
                  x2={LARGHEZZA - MARGINE.destra}
                  y2={y}
                  stroke="var(--border)"
                  strokeDasharray={valore === 0 ? undefined : "4 4"}
                />
                <text
                  x={MARGINE.sinistra - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="var(--muted-foreground)"
                  fontSize="11"
                >
                  {valore}%
                </text>
              </g>
            );
          })}

          <path
            d={percorsoLinea}
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {punti.map((punto, indice) => {
            const mostraData =
              indice === 0 ||
              indice === punti.length - 1 ||
              indice % passoEtichette === 0;
            return (
              <g key={punto.sessioneId ?? `${punto.data}-${indice}`}>
                <circle
                  cx={punto.x}
                  cy={punto.y}
                  r="4.5"
                  fill="var(--card)"
                  stroke="var(--primary)"
                  strokeWidth="2.5"
                >
                  <title>
                    {formattaDataSessione(punto.data)}: {punto.punteggio}%
                  </title>
                </circle>
                {mostraData && (
                  <text
                    x={punto.x}
                    y={ALTEZZA - 10}
                    textAnchor="middle"
                    fill="var(--muted-foreground)"
                    fontSize="11"
                  >
                    {punto.dataBreve}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
