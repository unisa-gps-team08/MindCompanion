"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Avviso } from "@/components/Avviso";
import { GraficoAndamentoPunteggi } from "@/components/GraficoAndamentoPunteggi";
import { IndicatoriAndamento } from "@/components/IndicatoriAndamento";
import {
  AccessoNegatoAndamento,
  AndamentoSkeleton,
  AndamentoVuoto,
} from "@/components/StatiAndamentoPaziente";
import { TabellaStoricoSessioni } from "@/components/TabellaStoricoSessioni";
import { Button, buttonVariants } from "@/components/ui/button";
import type { RispostaAndamentoPaziente } from "@/lib/andamento";
import type { PianoStimolazioneDettaglio } from "@/lib/pianoStimolazione";

type AndamentoPazienteViewProps = {
  /** Endpoint API di andamento, es. /api/doctor/patients/{id}/progress o /api/guardian/patients/{id}/progress. */
  endpointApi: string;
  /** Percorso della scheda del paziente per il ritorno, es. /medico/pazienti/{id}. */
  percorsoScheda: string;
  /** Percorso dell'elenco pazienti del ruolo (usato nel pannello 403), es. /medico. */
  percorsoElenco: string;
  /** Azione facoltativa in fondo a destra (es. "Modifica piano di stimolazione" di RF_MD_4 o "Riattiva piano" di RF_MD_6). */
  azioneSecondaria?: (
    dati: RispostaAndamentoPaziente,
    aggiornaPiano: (piano: PianoStimolazioneDettaglio) => void,
  ) => ReactNode;
};

type StatoCaricamento =
  | { chiaveCaricata: ""; fase: "iniziale" }
  | { chiaveCaricata: string; fase: "negato"; messaggio: string }
  | { chiaveCaricata: string; fase: "errore"; messaggio: string }
  | {
      chiaveCaricata: string;
      fase: "pronto";
      dati: RispostaAndamentoPaziente;
    };

type PayloadApi = Partial<RispostaAndamentoPaziente> & { errore?: string };

function isRispostaValida(dati: PayloadApi): dati is RispostaAndamentoPaziente {
  return (
    typeof dati.paziente === "object" &&
    dati.paziente !== null &&
    typeof dati.paziente.nome === "string" &&
    typeof dati.paziente.cognome === "string" &&
    typeof dati.paziente.codiceFiscale === "string" &&
    typeof dati.andamento === "object" &&
    dati.andamento !== null &&
    Array.isArray(dati.andamento.serieStorica) &&
    Array.isArray(dati.sessioni)
  );
}

/**
 * Vista riutilizzabile dell'andamento del paziente secondo il mockup UI_MD_1
 * (RF_MD_2, condivisa con RF_TT_2). Gestisce 401, 403, errori e stato vuoto (UC_MD_1 6.a1).
 */
export function AndamentoPazienteView({
  endpointApi,
  percorsoScheda,
  percorsoElenco,
  azioneSecondaria,
}: AndamentoPazienteViewProps) {
  const router = useRouter();
  const [tentativo, setTentativo] = useState(0);
  const [stato, setStato] = useState<StatoCaricamento>({
    chiaveCaricata: "",
    fase: "iniziale",
  });

  const chiaveRichiesta = `${endpointApi}|${tentativo}`;
  const inCaricamento = stato.chiaveCaricata !== chiaveRichiesta;

  useEffect(() => {
    const controller = new AbortController();

    async function caricaAndamento() {
      try {
        const risposta = await fetch(endpointApi, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (risposta.status === 401) {
          router.replace("/login");
          return;
        }

        const dati = (await risposta.json().catch(() => ({}))) as PayloadApi;

        if (risposta.status === 403) {
          setStato({
            chiaveCaricata: chiaveRichiesta,
            fase: "negato",
            messaggio:
              dati.errore ??
              "Accesso negato: questo paziente non è associato al tuo profilo.",
          });
          return;
        }

        if (!risposta.ok || !isRispostaValida(dati)) {
          setStato({
            chiaveCaricata: chiaveRichiesta,
            fase: "errore",
            messaggio:
              dati.errore ?? "Impossibile caricare l'andamento del paziente.",
          });
          return;
        }

        setStato({ chiaveCaricata: chiaveRichiesta, fase: "pronto", dati });
      } catch (errore: unknown) {
        if (errore instanceof DOMException && errore.name === "AbortError")
          return;
        setStato({
          chiaveCaricata: chiaveRichiesta,
          fase: "errore",
          messaggio:
            "Servizio non raggiungibile, controlla la connessione e riprova.",
        });
      }
    }

    void caricaAndamento();
    return () => controller.abort();
  }, [chiaveRichiesta, endpointApi, router]);

  if (inCaricamento || stato.fase === "iniziale") {
    return <AndamentoSkeleton />;
  }

  if (stato.fase === "negato") {
    return (
      <AccessoNegatoAndamento
        messaggio={stato.messaggio}
        percorsoElenco={percorsoElenco}
      />
    );
  }

  if (stato.fase === "errore") {
    return (
      <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5">
        <Link
          href={percorsoScheda}
          className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>Torna alla scheda paziente</span>
        </Link>
        <Avviso
          tipo="errore"
          azione={
            <Button
              variant="outline"
              size="sm"
              onClick={() => setTentativo((n) => n + 1)}
            >
              Riprova
            </Button>
          }
        >
          {stato.messaggio}
        </Avviso>
      </section>
    );
  }

  const { paziente, piano, andamento, sessioni } = stato.dati;

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <header className="flex flex-col gap-1.5 border-b border-border pb-4">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Andamento paziente
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Paziente:{" "}
          <span className="font-semibold text-foreground">
            {paziente.nome} {paziente.cognome}
          </span>{" "}
          <span className="font-mono text-xs sm:text-sm">
            ({paziente.codiceFiscale})
          </span>
        </p>
      </header>

      {piano?.stato === "SOSPESO" && (
        <Avviso tipo="informazione">
          Il piano di stimolazione di questo paziente è attualmente sospeso.
          {azioneSecondaria &&
            " La modifica dei parametri non è consentita finché il piano non viene riattivato."}{" "}
          Puoi comunque consultare lo storico delle sessioni svolte.
        </Avviso>
      )}

      <IndicatoriAndamento andamento={andamento} piano={piano} />

      {sessioni.length === 0 ? (
        <AndamentoVuoto />
      ) : (
        <>
          <GraficoAndamentoPunteggi serieStorica={andamento.serieStorica} />
          <TabellaStoricoSessioni sessioni={sessioni} />
        </>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <Link
          href={percorsoScheda}
          className={buttonVariants({ variant: "outline", size: "default" })}
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>Torna alla scheda paziente</span>
        </Link>
        {azioneSecondaria
          ? azioneSecondaria(stato.dati, (pianoAggiornato) =>
              setStato((corrente) =>
                corrente.fase === "pronto"
                  ? {
                      ...corrente,
                      dati: { ...corrente.dati, piano: pianoAggiornato },
                    }
                  : corrente,
              ),
            )
          : null}
      </footer>
    </section>
  );
}
