"use client";

import Link from "next/link";
import {
  CheckCircle2Icon,
  PauseCircleIcon,
  RotateCcwIcon,
  TrendingUpIcon,
  UtensilsIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AvviaSessioneButton } from "@/components/AvviaSessioneButton";
import { Avviso } from "@/components/Avviso";
import { QuestionarioAlimentareLink } from "@/components/QuestionarioAlimentareLink";
import { QuestionarioInformativoLink } from "@/components/QuestionarioInformativoLink";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  estraiMessaggioErrore,
  formattaLivello,
  type RispostaStatoSessioneCorrente,
} from "@/lib/sessioneStimolazione";
import { cn } from "@/lib/utils";

const CLASSE_COLLEGAMENTO =
  "h-auto min-h-14 justify-start gap-3 rounded-xl border-2 border-input bg-card px-5 py-4 text-lg font-semibold text-foreground hover:border-primary hover:bg-secondary";

type EsitoCaricamento =
  | { tipo: "pronto"; dati: RispostaStatoSessioneCorrente }
  | { tipo: "errore"; messaggio: string };

type ConfigCardStato = {
  titolo: string;
  descrizione: string;
  dettaglio?: string;
  modalitaAvvio?: "nuova" | "ripresa";
  icona?: "sospeso" | "completata";
};

function descriviCardStato(
  dati: RispostaStatoSessioneCorrente,
): ConfigCardStato {
  if (dati.statoPiano === "ASSENTE") {
    return {
      titolo: "Nessun piano di stimolazione",
      descrizione:
        "Il medico non ha ancora assegnato un piano di stimolazione.",
    };
  }
  if (dati.statoPiano === "SOSPESO") {
    return {
      titolo: "Piano sospeso",
      descrizione: "Il tuo piano è sospeso. Contatta il medico per informazioni.",
      icona: "sospeso",
    };
  }
  if (dati.sessioneCompletataOggi) {
    return {
      titolo: "Hai già completato la sessione di oggi",
      descrizione: "Ottimo lavoro! I tuoi risultati sono stati salvati.",
      icona: "completata",
    };
  }
  if (dati.sessioneAperta) {
    const { completati, totale, sequenzaCompletata } = dati.sessioneAperta;
    return {
      titolo: "Sessione di oggi in corso",
      descrizione: sequenzaCompletata
        ? "Hai risposto a tutti gli esercizi. Premi per concludere."
        : `Hai completato ${completati} di ${totale} esercizi.`,
      modalitaAvvio: "ripresa",
    };
  }
  return {
    titolo: "Sessione giornaliera prescritta",
    descrizione: "Premi il pulsante per iniziare gli esercizi di oggi.",
    dettaglio: dati.piano
      ? `Livello ${formattaLivello(dati.piano.livelloDifficolta)} • ${dati.piano.numeroEsercizi} esercizi`
      : undefined,
    modalitaAvvio: "nuova",
  };
}

function CardStatoSessione({
  dati,
  onAggiorna,
}: {
  dati: RispostaStatoSessioneCorrente;
  onAggiorna: () => void;
}) {
  const card = descriviCardStato(dati);
  const classeBordo =
    card.icona === "completata"
      ? "border-success/40"
      : card.modalitaAvvio
        ? "border-primary/40"
        : "border-border";

  return (
    <div
      className={cn(
        "flex flex-col gap-5 rounded-2xl border-2 bg-card p-6 shadow-xs md:p-8",
        classeBordo,
      )}
    >
      <div className="flex items-start gap-4">
        {card.icona === "sospeso" && (
          <PauseCircleIcon
            aria-hidden="true"
            className="mt-1 size-8 shrink-0 text-primary"
          />
        )}
        {card.icona === "completata" && (
          <CheckCircle2Icon
            aria-hidden="true"
            className="mt-1 size-8 shrink-0 text-success"
          />
        )}
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold text-primary">{card.titolo}</h2>
          <p className="text-lg leading-relaxed text-foreground">
            {card.descrizione}
          </p>
          {card.dettaglio && (
            <p className="text-lg font-medium text-foreground">
              {card.dettaglio}
            </p>
          )}
        </div>
      </div>
      {card.modalitaAvvio && (
        <AvviaSessioneButton
          modalita={card.modalitaAvvio}
          onStatoCambiato={onAggiorna}
        />
      )}
    </div>
  );
}

// Home dell'Area Paziente (UI_PZ_1 fig_59, RNF_USA_2..RNF_USA_6): 1 azione principale,
// max 3 collegamenti secondari, testi >= 18px e alto contrasto.
export function HomePazientePage() {
  const router = useRouter();
  const [tentativo, setTentativo] = useState(0);
  const [stato, setStato] = useState<{
    chiave: number;
    esito: EsitoCaricamento;
  } | null>(null);
  const esito = stato?.chiave === tentativo ? stato.esito : null;

  useEffect(() => {
    const controller = new AbortController();
    async function carica() {
      try {
        const risposta = await fetch("/api/patient/sessions/current", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (risposta.status === 401) {
          router.replace("/login");
          return;
        }
        const dati = (await risposta.json().catch(() => null)) as
          | RispostaStatoSessioneCorrente
          | { errore?: string }
          | null;
        if (!risposta.ok || !dati || !("statoPiano" in dati)) {
          setStato({
            chiave: tentativo,
            esito: {
              tipo: "errore",
              messaggio: estraiMessaggioErrore(
                dati,
                "Servizio non disponibile, riprova tra poco.",
              ),
            },
          });
          return;
        }
        setStato({ chiave: tentativo, esito: { tipo: "pronto", dati } });
      } catch (errore: unknown) {
        if (errore instanceof DOMException && errore.name === "AbortError") {
          return;
        }
        setStato({
          chiave: tentativo,
          esito: {
            tipo: "errore",
            messaggio:
              "Servizio non raggiungibile, controlla la connessione e riprova.",
          },
        });
      }
    }
    void carica();
    return () => controller.abort();
  }, [router, tentativo]);

  const ricarica = () => setTentativo((n) => n + 1);
  const nomeCompleto =
    esito?.tipo === "pronto"
      ? `${esito.dati.paziente.nome} ${esito.dati.paziente.cognome}`.trim()
      : "";

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-4xl font-bold tracking-[-0.02em] text-primary">
          {nomeCompleto ? `Ciao, ${nomeCompleto}` : "Area personale"}
        </h1>
      </header>

      <section aria-label="Sessione di stimolazione cognitiva">
        {!esito ? (
          <div
            aria-busy="true"
            aria-label="Caricamento della sessione giornaliera"
            className="flex flex-col gap-4 rounded-2xl border-2 border-border bg-card p-6 md:p-8"
          >
            <Skeleton className="h-8 w-72" />
            <Skeleton className="h-6 w-full max-w-md" />
            <Skeleton className="h-14 w-56 rounded-xl" />
          </div>
        ) : esito.tipo === "errore" ? (
          <Avviso
            tipo="errore"
            className="text-lg"
            azione={
              <Button
                type="button"
                variant="outline"
                onClick={ricarica}
                className="h-12 gap-2 px-5 text-lg font-semibold text-foreground"
              >
                <RotateCcwIcon aria-hidden="true" className="size-5" />
                Riprova
              </Button>
            }
          >
            {esito.messaggio}
          </Avviso>
        ) : (
          <CardStatoSessione dati={esito.dati} onAggiorna={ricarica} />
        )}
      </section>

      <section aria-label="Altre sezioni" className="flex flex-col gap-4">
        <h2 className="text-xl font-bold text-primary">Altre sezioni</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/paziente/andamento"
            className={cn(
              buttonVariants({ variant: "outline" }),
              CLASSE_COLLEGAMENTO,
            )}
          >
            <TrendingUpIcon aria-hidden="true" className="size-6 text-primary" />
            Storico e Andamento
          </Link>
          <Link
            href="/paziente/piano-alimentare"
            className={cn(
              buttonVariants({ variant: "outline" }),
              CLASSE_COLLEGAMENTO,
            )}
          >
            <UtensilsIcon aria-hidden="true" className="size-6 text-primary" />
            Piano Alimentare
          </Link>
          <QuestionarioAlimentareLink className={CLASSE_COLLEGAMENTO} />
          <QuestionarioInformativoLink className={CLASSE_COLLEGAMENTO} />
        </div>
      </section>
    </div>
  );
}
