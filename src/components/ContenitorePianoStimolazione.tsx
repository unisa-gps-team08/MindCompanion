"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Avviso } from "@/components/Avviso";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { PianoStimolazioneDettaglio } from "@/lib/pianoStimolazione";
import type { PazienteAssociato } from "@/lib/validazioneRicercaPazienti";

type StatoContesto =
  | { chiave: ""; fase: "iniziale" }
  | { chiave: string; fase: "negato"; messaggio: string }
  | { chiave: string; fase: "errore"; messaggio: string }
  | {
      chiave: string;
      fase: "caricato";
      paziente: PazienteAssociato;
      piano: PianoStimolazioneDettaglio | null;
    };

type RispostaPaziente = { paziente?: PazienteAssociato; errore?: string };
type RispostaPiano = {
  piano?: PianoStimolazioneDettaglio;
  pianoAssente?: boolean;
  errore?: string;
};

export type ContestoPianoCaricato = {
  paziente: PazienteAssociato;
  piano: PianoStimolazioneDettaglio | null;
  segnalaAccessoNegato: (messaggio: string) => void;
  segnalaPianoSospeso: () => void;
  aggiornaPiano: (piano: PianoStimolazioneDettaglio) => void;
};

type ContenitorePianoStimolazioneProps = {
  pazienteId: string;
  titolo: string;
  percorsoRitornoErrore: string;
  etichettaRitornoErrore: string;
  children: (contesto: ContestoPianoCaricato) => ReactNode;
};

/** Segnaposto di caricamento condiviso tra le pagine creazione e modifica piano. */
export function NuovoPianoSkeleton() {
  return (
    <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5">
      <Skeleton className="h-12 w-72 max-w-full rounded-lg" />
      <Skeleton className="h-44 w-full rounded-xl" />
      <Skeleton className="h-36 w-full rounded-xl" />
    </section>
  );
}

/**
 * Contenitore condiviso da Creazione (RF_MD_1) e Revisione (RF_MD_4) del piano di stimolazione:
 * carica in parallelo paziente e piano, gestendo 401, 403, errori con retry e intestazione.
 */
export function ContenitorePianoStimolazione({
  pazienteId,
  titolo,
  percorsoRitornoErrore,
  etichettaRitornoErrore,
  children,
}: ContenitorePianoStimolazioneProps) {
  const router = useRouter();
  const [tentativo, setTentativo] = useState(0);
  const [stato, setStato] = useState<StatoContesto>({
    chiave: "",
    fase: "iniziale",
  });

  const idCodificato = encodeURIComponent(pazienteId);
  const chiaveRichiesta = `${idCodificato}|${tentativo}`;
  const inCaricamento = stato.chiave !== chiaveRichiesta;

  useEffect(() => {
    const controller = new AbortController();

    async function caricaContesto() {
      try {
        const [rispostaPaziente, rispostaPiano] = await Promise.all([
          fetch(`/api/doctor/patients/${idCodificato}`, {
            cache: "no-store",
            signal: controller.signal,
          }),
          fetch(`/api/doctor/patients/${idCodificato}/stimulation-plan`, {
            cache: "no-store",
            signal: controller.signal,
          }),
        ]);

        if (rispostaPaziente.status === 401 || rispostaPiano.status === 401) {
          router.replace("/login");
          return;
        }

        const datiPaziente = (await rispostaPaziente
          .json()
          .catch(() => ({}))) as RispostaPaziente;
        const datiPiano = (await rispostaPiano
          .json()
          .catch(() => ({}))) as RispostaPiano;

        if (rispostaPaziente.status === 403 || rispostaPiano.status === 403) {
          setStato({
            chiave: chiaveRichiesta,
            fase: "negato",
            messaggio:
              datiPiano.errore ??
              datiPaziente.errore ??
              "Accesso negato: il paziente non è associato al tuo profilo.",
          });
          return;
        }

        if (!rispostaPaziente.ok || !datiPaziente.paziente) {
          setStato({
            chiave: chiaveRichiesta,
            fase: "errore",
            messaggio:
              datiPaziente.errore ??
              "Impossibile caricare i dati del paziente.",
          });
          return;
        }

        if (rispostaPiano.ok && datiPiano.piano) {
          setStato({
            chiave: chiaveRichiesta,
            fase: "caricato",
            paziente: datiPaziente.paziente,
            piano: datiPiano.piano,
          });
          return;
        }

        if (rispostaPiano.status === 404 && datiPiano.pianoAssente === true) {
          setStato({
            chiave: chiaveRichiesta,
            fase: "caricato",
            paziente: datiPaziente.paziente,
            piano: null,
          });
          return;
        }

        setStato({
          chiave: chiaveRichiesta,
          fase: "errore",
          messaggio:
            datiPiano.errore ??
            "Impossibile verificare lo stato del piano di stimolazione.",
        });
      } catch (errore: unknown) {
        if (errore instanceof DOMException && errore.name === "AbortError")
          return;
        setStato({
          chiave: chiaveRichiesta,
          fase: "errore",
          messaggio:
            "Servizio non raggiungibile, controlla la connessione e riprova.",
        });
      }
    }

    void caricaContesto();
    return () => controller.abort();
  }, [chiaveRichiesta, idCodificato, router]);

  if (inCaricamento || stato.fase === "iniziale") return <NuovoPianoSkeleton />;

  if (stato.fase === "negato") {
    return (
      <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5">
        <div
          role="alert"
          className="flex flex-col items-start gap-4 rounded-xl border border-destructive/30 bg-card p-6 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
              <ShieldAlert aria-hidden="true" className="size-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-destructive">
                Accesso negato
              </h1>
              <p className="text-sm text-foreground">{stato.messaggio}</p>
            </div>
          </div>
          <Link href="/medico" className={buttonVariants()}>
            Torna a I miei pazienti
          </Link>
        </div>
      </section>
    );
  }

  if (stato.fase === "errore") {
    return (
      <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5">
        <Link
          href={percorsoRitornoErrore}
          className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>{etichettaRitornoErrore}</span>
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

  const { paziente, piano } = stato;

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6">
      <header className="flex flex-col gap-1.5 border-b border-border pb-4">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {titolo}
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

      {children({
        paziente,
        piano,
        segnalaAccessoNegato: (messaggio) =>
          setStato({ chiave: chiaveRichiesta, fase: "negato", messaggio }),
        segnalaPianoSospeso: () =>
          setStato({
            chiave: chiaveRichiesta,
            fase: "caricato",
            paziente,
            piano: piano ? { ...piano, stato: "SOSPESO" } : null,
          }),
        aggiornaPiano: (pianoAggiornato) =>
          setStato({
            chiave: chiaveRichiesta,
            fase: "caricato",
            paziente,
            piano: pianoAggiornato,
          }),
      })}
    </section>
  );
}
