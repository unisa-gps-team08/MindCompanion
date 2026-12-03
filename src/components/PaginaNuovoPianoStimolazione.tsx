"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Avviso } from "@/components/Avviso";
import { CreaPianoStimolazioneForm } from "@/components/CreaPianoStimolazioneForm";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ETICHETTE_STATO_PIANO,
  type PianoStimolazioneDettaglio,
} from "@/lib/pianoStimolazione";
import type { PazienteAssociato } from "@/lib/validazioneRicercaPazienti";

type StatoPagina =
  | { chiave: ""; fase: "iniziale" }
  | { chiave: string; fase: "negato"; messaggio: string }
  | { chiave: string; fase: "errore"; messaggio: string }
  | {
      chiave: string;
      fase: "piano_esistente";
      paziente: PazienteAssociato;
      piano: PianoStimolazioneDettaglio;
    }
  | { chiave: string; fase: "pronto"; paziente: PazienteAssociato };

type RispostaPaziente = { paziente?: PazienteAssociato; errore?: string };
type RispostaPiano = {
  piano?: PianoStimolazioneDettaglio;
  pianoAssente?: boolean;
  errore?: string;
};

/** Segnaposto di caricamento condiviso con il Suspense della pagina. */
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
 * Contenitore della pagina /medico/pazienti/[id]/piano/nuovo (RF_MD_1, UC_MD_2):
 * verifica associazione (403) e assenza di un piano esistente prima di mostrare il modulo.
 */
export function PaginaNuovoPianoStimolazione({
  pazienteId,
}: {
  pazienteId: string;
}) {
  const router = useRouter();
  const [tentativo, setTentativo] = useState(0);
  const [stato, setStato] = useState<StatoPagina>({
    chiave: "",
    fase: "iniziale",
  });

  const idCodificato = encodeURIComponent(pazienteId);
  const percorsoScheda = `/medico/pazienti/${idCodificato}`;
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
              datiPaziente.errore ?? "Impossibile caricare i dati del paziente.",
          });
          return;
        }

        if (rispostaPiano.ok && datiPiano.piano) {
          setStato({
            chiave: chiaveRichiesta,
            fase: "piano_esistente",
            paziente: datiPaziente.paziente,
            piano: datiPiano.piano,
          });
          return;
        }

        if (rispostaPiano.status === 404 && datiPiano.pianoAssente === true) {
          setStato({
            chiave: chiaveRichiesta,
            fase: "pronto",
            paziente: datiPaziente.paziente,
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

  if (inCaricamento || stato.fase === "iniziale") {
    return <NuovoPianoSkeleton />;
  }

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

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6">
      <header className="flex flex-col gap-1.5 border-b border-border pb-4">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Crea piano di stimolazione
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Paziente:{" "}
          <span className="font-semibold text-foreground">
            {stato.paziente.nome} {stato.paziente.cognome}
          </span>{" "}
          <span className="font-mono text-xs sm:text-sm">
            ({stato.paziente.codiceFiscale})
          </span>
        </p>
      </header>

      {stato.fase === "piano_esistente" ? (
        <div className="flex flex-col items-start gap-4">
          <Avviso tipo="informazione">
            Questo paziente ha già un piano di stimolazione nello stato{" "}
            <strong>{ETICHETTE_STATO_PIANO[stato.piano.stato]}</strong>. Ogni
            paziente può avere al massimo un piano di stimolazione.
          </Avviso>
          <Link
            href={percorsoScheda}
            className={buttonVariants({ className: "h-11 px-5 text-base" })}
          >
            Torna alla scheda paziente
          </Link>
        </div>
      ) : (
        <CreaPianoStimolazioneForm
          paziente={stato.paziente}
          percorsoScheda={percorsoScheda}
          onAccessoNegato={(messaggio) =>
            setStato({ chiave: chiaveRichiesta, fase: "negato", messaggio })
          }
        />
      )}
    </section>
  );
}
