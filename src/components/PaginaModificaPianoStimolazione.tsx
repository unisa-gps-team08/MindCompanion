"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, PlayCircle, ShieldAlert } from "lucide-react";
import { Avviso } from "@/components/Avviso";
import { ModificaPianoStimolazioneForm } from "@/components/ModificaPianoStimolazioneForm";
import { NuovoPianoSkeleton } from "@/components/PaginaNuovoPianoStimolazione";
import { Button, buttonVariants } from "@/components/ui/button";
import type { PianoStimolazioneDettaglio } from "@/lib/pianoStimolazione";
import type { PazienteAssociato } from "@/lib/validazioneRicercaPazienti";

type StatoPagina =
  | { chiave: ""; fase: "iniziale" }
  | { chiave: string; fase: "negato"; messaggio: string }
  | { chiave: string; fase: "errore"; messaggio: string }
  | { chiave: string; fase: "assente"; paziente: PazienteAssociato }
  | { chiave: string; fase: "sospeso"; paziente: PazienteAssociato }
  | {
      chiave: string;
      fase: "attivo";
      paziente: PazienteAssociato;
      piano: PianoStimolazioneDettaglio;
    };

type RispostaPaziente = { paziente?: PazienteAssociato; errore?: string };
type RispostaPiano = {
  piano?: PianoStimolazioneDettaglio;
  pianoAssente?: boolean;
  errore?: string;
};

/**
 * Contenitore della pagina /medico/pazienti/[id]/piano/modifica (RF_MD_4, UC_MD_1):
 * carica i parametri correnti del piano attivo; blocca la modifica se il piano è sospeso
 * (flussi 4.a1 / 7.a1–7.a2) offrendo "Riattiva piano" verso la scheda del paziente.
 */
export function PaginaModificaPianoStimolazione({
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
  const percorsoAndamento = `/medico/pazienti/${idCodificato}/andamento`;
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

        if (rispostaPiano.status === 404 && datiPiano.pianoAssente === true) {
          setStato({
            chiave: chiaveRichiesta,
            fase: "assente",
            paziente: datiPaziente.paziente,
          });
          return;
        }

        if (rispostaPiano.ok && datiPiano.piano) {
          if (datiPiano.piano.stato === "SOSPESO") {
            setStato({
              chiave: chiaveRichiesta,
              fase: "sospeso",
              paziente: datiPaziente.paziente,
            });
            return;
          }
          setStato({
            chiave: chiaveRichiesta,
            fase: "attivo",
            paziente: datiPaziente.paziente,
            piano: datiPiano.piano,
          });
          return;
        }

        setStato({
          chiave: chiaveRichiesta,
          fase: "errore",
          messaggio:
            datiPiano.errore ??
            "Impossibile caricare il piano di stimolazione.",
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
          href={percorsoAndamento}
          className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>Torna all&apos;andamento</span>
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
          Modifica piano di stimolazione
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

      {stato.fase === "assente" && (
        <div className="flex flex-col items-start gap-4">
          <Avviso tipo="informazione">
            Questo paziente non ha ancora un piano di stimolazione assegnato.
          </Avviso>
          <div className="flex flex-wrap gap-3">
            <Link
              href={percorsoScheda}
              className={buttonVariants({
                variant: "outline",
                className: "h-11 px-5 text-base",
              })}
            >
              Torna alla scheda paziente
            </Link>
            <Link
              href={`/medico/pazienti/${idCodificato}/piano/nuovo`}
              className={buttonVariants({ className: "h-11 px-5 text-base" })}
            >
              Aggiungi piano di stimolazione
            </Link>
          </div>
        </div>
      )}

      {stato.fase === "sospeso" && (
        <div className="flex flex-col items-start gap-4">
          <Avviso tipo="informazione">
            Piano sospeso: modifica non consentita. Riattiva il piano dalla
            scheda del paziente prima di modificarne i parametri.
          </Avviso>
          <div className="flex flex-wrap gap-3">
            <Link
              href={percorsoAndamento}
              className={buttonVariants({
                variant: "outline",
                className: "h-11 px-5 text-base",
              })}
            >
              Torna all&apos;andamento
            </Link>
            <Link
              href={percorsoScheda}
              className={buttonVariants({ className: "h-11 px-5 text-base" })}
            >
              <PlayCircle aria-hidden="true" className="size-4" />
              <span>Riattiva piano</span>
            </Link>
          </div>
        </div>
      )}

      {stato.fase === "attivo" && (
        <ModificaPianoStimolazioneForm
          pazienteId={pazienteId}
          pianoIniziale={stato.piano}
          percorsoScheda={percorsoScheda}
          onAccessoNegato={(messaggio) =>
            setStato({ chiave: chiaveRichiesta, fase: "negato", messaggio })
          }
          onPianoSospeso={() =>
            setStato({
              chiave: chiaveRichiesta,
              fase: "sospeso",
              paziente: stato.paziente,
            })
          }
        />
      )}
    </section>
  );
}
