"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useState } from "react";
import { Plus, Puzzle } from "lucide-react";
import { Avviso } from "@/components/Avviso";
import { EliminaPianoStimolazioneButton } from "@/components/EliminaPianoStimolazioneButton";
import { RiattivaPianoStimolazioneButton } from "@/components/RiattivaPianoStimolazioneButton";
import { SospendiPianoStimolazioneButton } from "@/components/SospendiPianoStimolazioneButton";
import { ToastEsito, type DatiToast } from "@/components/ToastEsito";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ETICHETTE_STATO_PIANO,
  formattaDataPiano,
  formattaLivelloPiano,
  type PianoStimolazioneDettaglio,
} from "@/lib/pianoStimolazione";
import { cn } from "@/lib/utils";

type StatoPiano =
  | { fase: "caricamento" }
  | { fase: "nascosto" }
  | { fase: "assente" }
  | { fase: "presente"; piano: PianoStimolazioneDettaglio };

type RispostaPiano = {
  piano?: PianoStimolazioneDettaglio;
  pianoAssente?: boolean;
};

/**
 * Riquadro del piano di stimolazione nella scheda del paziente del medico (RF_MD_1, RF_MD_5, RF_MD_6, RF_MD_10):
 * mostra "Aggiungi piano di stimolazione" solo se il paziente non ha un piano (Paziente 0..1
 * PianoStimolazione), altrimenti mostra i parametri del piano e le azioni consentite dallo stato.
 */
export function RiepilogoPianoStimolazione({
  pazienteId,
}: {
  pazienteId: string;
}) {
  const idTitolo = useId();
  const [stato, setStato] = useState<StatoPiano>({ fase: "caricamento" });
  const [toast, setToast] = useState<DatiToast | null>(null);
  const idCodificato = encodeURIComponent(pazienteId);
  const chiudiToast = useCallback(() => setToast(null), []);

  const gestisciSospensione = useCallback(
    (pianoAggiornato: PianoStimolazioneDettaglio) => {
      setStato({ fase: "presente", piano: pianoAggiornato });
      setToast({
        id: Date.now(),
        tipo: "successo",
        messaggio:
          "Piano di stimolazione sospeso. Il paziente non potrà avviare nuove sessioni finché il piano non verrà riattivato.",
      });
    },
    [],
  );

  const gestisciRiattivazione = useCallback(
    (pianoAggiornato: PianoStimolazioneDettaglio) => {
      setStato({ fase: "presente", piano: pianoAggiornato });
      setToast({
        id: Date.now(),
        tipo: "successo",
        messaggio:
          "Piano di stimolazione riattivato. Il paziente può nuovamente avviare le sessioni di esercizi.",
      });
    },
    [],
  );

  const gestisciEliminazione = useCallback(() => {
    setStato({ fase: "assente" });
    setToast({
      id: Date.now(),
      tipo: "successo",
      messaggio:
        "Piano di stimolazione eliminato. Le sessioni svolte restano consultabili nell'andamento.",
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/doctor/patients/${idCodificato}/stimulation-plan`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (risposta) => {
        const dati = (await risposta.json().catch(() => ({}))) as RispostaPiano;
        if (risposta.status === 404 && dati.pianoAssente === true) {
          setStato({ fase: "assente" });
          return;
        }
        if (risposta.ok && dati.piano) {
          setStato({ fase: "presente", piano: dati.piano });
          return;
        }
        // Se 403 o errore di caricamento, SchedaPazientePage gestisce già il pannello principale.
        setStato({ fase: "nascosto" });
      })
      .catch((errore: unknown) => {
        if (!(errore instanceof DOMException && errore.name === "AbortError")) {
          setStato({ fase: "nascosto" });
        }
      });

    return () => controller.abort();
  }, [idCodificato]);

  if (stato.fase === "nascosto") return null;

  return (
    <>
      <section
        aria-labelledby={idTitolo}
        className="mx-auto flex w-full max-w-5xl flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
              <Puzzle aria-hidden="true" className="size-5" />
            </div>
            <h2 id={idTitolo} className="text-base font-semibold">
              Piano di stimolazione cognitiva
            </h2>
          </div>

          {stato.fase === "presente" && (
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold",
                stato.piano.stato === "ATTIVO"
                  ? "border-success/30 bg-success/10 text-success"
                  : "border-border bg-secondary text-secondary-foreground",
              )}
            >
              {ETICHETTE_STATO_PIANO[stato.piano.stato]}
            </span>
          )}
        </div>

        {stato.fase === "caricamento" && (
          <Skeleton className="h-20 w-full rounded-lg" />
        )}

        {stato.fase === "assente" && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-dashed border-border bg-muted/40 p-4">
            <div className="flex flex-col gap-1">
              <p className="text-sm font-semibold text-foreground">
                Nessun piano di stimolazione attivo o sospeso
              </p>
              <p className="text-sm text-muted-foreground">
                Il paziente non ha ancora un percorso cognitivo assegnato.
              </p>
            </div>
            <Link
              href={`/medico/pazienti/${idCodificato}/piano/nuovo`}
              className={buttonVariants({ className: "h-11 px-4 text-base" })}
            >
              <Plus aria-hidden="true" className="size-4" />
              <span>Aggiungi piano di stimolazione</span>
            </Link>
          </div>
        )}

        {stato.fase === "presente" && (
          <div className="flex flex-col gap-4">
            {stato.piano.stato === "SOSPESO" && (
              <Avviso tipo="informazione">
                Piano sospeso: il paziente non può avviare nuove sessioni e la
                modifica dei parametri non è consentita finché il piano non
                viene riattivato.
              </Avviso>
            )}
            <dl className="grid gap-4 rounded-lg border border-border bg-background/60 p-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Livello di difficoltà
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-foreground">
                  {formattaLivelloPiano(stato.piano.livelloDifficolta)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Esercizi per sessione
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-foreground">
                  {stato.piano.numeroEsercizi}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Data creazione
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-foreground">
                  {formattaDataPiano(stato.piano.dataCreazione)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Ultima revisione
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-foreground">
                  {stato.piano.dataUltimaRevisione
                    ? formattaDataPiano(stato.piano.dataUltimaRevisione)
                    : "—"}
                </dd>
              </div>
            </dl>
            <div className="flex flex-wrap items-center justify-end gap-3">
              {stato.piano.stato === "ATTIVO" ? (
                <SospendiPianoStimolazioneButton
                  pazienteId={pazienteId}
                  onSospeso={gestisciSospensione}
                />
              ) : (
                <RiattivaPianoStimolazioneButton
                  pazienteId={pazienteId}
                  onRiattivato={gestisciRiattivazione}
                />
              )}
              <EliminaPianoStimolazioneButton
                pazienteId={pazienteId}
                onEliminato={gestisciEliminazione}
              />
            </div>
          </div>
        )}
      </section>
      <ToastEsito toast={toast} onChiudi={chiudiToast} />
    </>
  );
}
