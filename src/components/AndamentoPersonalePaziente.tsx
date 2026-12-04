"use client";

import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";
import {
  CaricamentoPaziente,
  ErrorePaziente,
} from "@/components/StatoPaginaPaziente";
import { buttonVariants } from "@/components/ui/button";
import { useCaricaDatiPaziente } from "@/hooks/useCaricaDatiPaziente";
import {
  formattaDataSessione,
  formattaStatoSessione,
  type PuntoSerieAndamento,
  type RispostaAndamentoPersonale,
  type SessioneAndamento,
} from "@/lib/andamento";
import { cn } from "@/lib/utils";

const MAX_BARRE_ANDAMENTO = 8;

function Riepilogo({ dati }: { dati: RispostaAndamentoPersonale }) {
  const { numeroSessioniCompletate, punteggioMedio } = dati.andamento;
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-2xl border-2 border-border bg-card p-6">
        <dt className="text-lg text-muted-foreground">Sessioni completate</dt>
        <dd className="text-3xl font-bold text-foreground">
          {numeroSessioniCompletate}
        </dd>
      </div>
      <div className="rounded-2xl border-2 border-border bg-card p-6">
        <dt className="text-lg text-muted-foreground">Punteggio medio</dt>
        <dd className="text-3xl font-bold text-foreground">
          {punteggioMedio !== null ? `${punteggioMedio}%` : "—"}
        </dd>
      </div>
    </dl>
  );
}

// Barre orizzontali al posto di un grafico con assi: etichette sempre da 18 px e valore in chiaro.
function BarrePunteggi({ serie }: { serie: readonly PuntoSerieAndamento[] }) {
  if (serie.length < 2) return null;
  const recenti = serie.slice(-MAX_BARRE_ANDAMENTO);
  return (
    <section
      aria-labelledby="titolo-andamento-tempo"
      className="flex flex-col gap-4 rounded-2xl border-2 border-border bg-card p-6"
    >
      <h2 id="titolo-andamento-tempo" className="text-2xl font-bold">
        Come stai andando
      </h2>
      <ul className="flex flex-col gap-3">
        {recenti.map((punto) => (
          <li
            key={punto.sessioneId ?? punto.data}
            className="grid grid-cols-[7rem_1fr_4rem] items-center gap-3 text-lg"
          >
            <span>{formattaDataSessione(punto.data)}</span>
            <span
              aria-hidden="true"
              className="h-5 overflow-hidden rounded-full bg-secondary"
            >
              <span
                className="block h-full rounded-full bg-primary"
                style={{ width: `${punto.punteggio}%` }}
              />
            </span>
            <span className="text-right font-semibold">{punto.punteggio}%</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RigaSessione({ sessione }: { sessione: SessioneAndamento }) {
  return (
    <li>
      <Link
        href={`/paziente/andamento/${encodeURIComponent(sessione.id)}`}
        className={cn(
          "flex items-center justify-between gap-4 rounded-2xl border-2 border-border bg-card p-5",
          "transition-colors outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/40",
        )}
      >
        <span className="flex flex-col gap-1">
          <span className="text-xl font-semibold text-foreground">
            {formattaDataSessione(sessione.data)}
          </span>
          <span className="text-lg text-muted-foreground">
            {formattaStatoSessione(sessione.stato)} · {sessione.eserciziSvolti}{" "}
            di {sessione.eserciziTotali} esercizi
          </span>
        </span>
        <span className="flex items-center gap-2 text-xl font-bold text-foreground">
          {sessione.punteggio !== null ? `${sessione.punteggio}%` : "—"}
          <ChevronRightIcon aria-hidden="true" className="size-6" />
        </span>
      </Link>
    </li>
  );
}

/**
 * Storico e andamento del paziente (RF_PZ_2, SC_PZ_4): testi da 18 px e, come unica azione
 * principale, il ritorno alla home (RNF_USA_3, RNF_USA_6); le righe aprono il dettaglio.
 */
export function AndamentoPersonalePaziente() {
  const { esito, riprova } = useCaricaDatiPaziente<RispostaAndamentoPersonale>(
    "/api/patient/progress",
  );

  if (esito.fase === "caricamento") return <CaricamentoPaziente />;
  if (esito.fase !== "pronto") {
    return (
      <ErrorePaziente
        messaggio={
          esito.fase === "errore"
            ? esito.messaggio
            : "Non riesco a trovare i tuoi dati."
        }
        onRiprova={riprova}
      />
    );
  }

  const { dati } = esito;
  return (
    <div className="flex flex-col gap-6">
      {dati.sessioni.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-border bg-card p-6 text-lg">
          Non hai ancora fatto nessuna sessione. Quando ne completi una, la
          trovi qui.
        </p>
      ) : (
        <>
          <Riepilogo dati={dati} />
          <BarrePunteggi serie={dati.andamento.serieStorica} />
          <section
            aria-labelledby="titolo-storico"
            className="flex flex-col gap-4"
          >
            <h2 id="titolo-storico" className="text-2xl font-bold">
              Le tue sessioni
            </h2>
            <ul className="flex flex-col gap-3">
              {dati.sessioni.map((sessione) => (
                <RigaSessione key={sessione.id} sessione={sessione} />
              ))}
            </ul>
          </section>
        </>
      )}
      <Link
        href="/paziente"
        className={buttonVariants({ size: "lg", className: "h-14 text-lg" })}
      >
        Torna alla home
      </Link>
    </div>
  );
}
