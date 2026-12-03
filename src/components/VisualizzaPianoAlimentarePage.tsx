"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Avviso } from "@/components/Avviso";
import { DettaglioPianoAlimentare } from "@/components/DettaglioPianoAlimentare";
import { ToastEsito, type DatiToast } from "@/components/ToastEsito";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { PianoAlimentareDettaglio } from "@/lib/pianoAlimentare";

type Esito =
  | { tipo: "piano"; piano: PianoAlimentareDettaglio }
  | { tipo: "assente"; messaggio: string }
  | { tipo: "negato"; messaggio: string }
  | { tipo: "errore"; messaggio: string };

type Risposta = {
  piano?: PianoAlimentareDettaglio;
  pianoAssente?: boolean;
  errore?: string;
};

type EndpointPiano =
  | {
      /** Endpoint completo dell'API (es. "/api/patient/meal-plan"); sostituisce l'URL composto. */
      endpointApi: string;
      endpointApiBase?: string;
      pazienteId?: string;
    }
  | {
      endpointApi?: undefined;
      /** Base dell'API del ruolo, es. "/api/nutritionist/patients". */
      endpointApiBase: string;
      pazienteId: string;
    };

type AzioniPiano =
  | {
      /** Solo il nutrizionista crea, modifica ed elimina il piano. */
      gestionePiano: true;
      pazienteId: string;
      /** Scheda del paziente da cui si arriva, es. "/nutrizionista/pazienti/<id>". */
      percorsoScheda: string;
    }
  | {
      gestionePiano: false;
      percorsoScheda?: string;
    };

type VisualizzaPianoAlimentarePageProps = EndpointPiano & AzioniPiano;

async function leggiEsito(risposta: Response): Promise<Esito> {
  const dati = (await risposta.json().catch(() => ({}))) as Risposta;
  if (risposta.ok && dati.piano) return { tipo: "piano", piano: dati.piano };
  if (risposta.status === 404 && dati.pianoAssente) {
    return {
      tipo: "assente",
      messaggio: dati.errore ?? "Non è ancora disponibile un piano alimentare.",
    };
  }
  if (risposta.status === 403) {
    return {
      tipo: "negato",
      messaggio: dati.errore ?? "Accesso negato a questo piano alimentare.",
    };
  }
  return {
    tipo: "errore",
    messaggio: dati.errore ?? "Impossibile caricare il piano alimentare.",
  };
}

// VisualizzaPianoAlimentarePage (RF_NT_7, RF_PZ_3, RF_TT_1): legge il piano dall'API del ruolo
// e lo mostra nelle viste giornaliera e settimanale.
export function VisualizzaPianoAlimentarePage({
  pazienteId,
  endpointApi,
  endpointApiBase,
  percorsoScheda,
  gestionePiano,
}: VisualizzaPianoAlimentarePageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const parametri = useSearchParams();
  // Dopo ModificaPianoAlimentare (RF_NT_4) il form torna qui con ?esito=modificato: si mostra
  // il toast una volta e si toglie il parametro, così un ricaricamento non lo ripete.
  const [toast, setToast] = useState<DatiToast | null>(() =>
    gestionePiano && parametri.get("esito") === "modificato"
      ? {
          id: Date.now(),
          tipo: "successo",
          messaggio: "Piano alimentare aggiornato.",
        }
      : null,
  );
  const chiudiToast = useCallback(() => setToast(null), []);
  useEffect(() => {
    if (gestionePiano && parametri.get("esito") === "modificato") {
      router.replace(pathname, { scroll: false });
    }
  }, [gestionePiano, parametri, pathname, router]);
  const [tentativo, setTentativo] = useState(0);
  const [stato, setStato] = useState<{ chiave: string; esito: Esito } | null>(
    null,
  );
  const urlPiano =
    endpointApi ??
    `${endpointApiBase}/${encodeURIComponent(pazienteId ?? "")}/meal-plan`;
  const chiave = `${urlPiano}|${tentativo}`;
  const esito = stato?.chiave === chiave ? stato.esito : null;

  useEffect(() => {
    const controller = new AbortController();
    fetch(urlPiano, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (risposta) => {
        if (risposta.status === 401) {
          router.replace("/login");
          return;
        }
        setStato({ chiave, esito: await leggiEsito(risposta) });
      })
      .catch((errore: unknown) => {
        if (errore instanceof DOMException && errore.name === "AbortError")
          return;
        setStato({
          chiave,
          esito: {
            tipo: "errore",
            messaggio:
              "Servizio non raggiungibile, controlla la connessione e riprova.",
          },
        });
      });
    return () => controller.abort();
  }, [chiave, router, urlPiano]);

  if (!esito) {
    return (
      <div
        aria-busy="true"
        aria-label="Caricamento del piano alimentare"
        className="flex flex-col gap-4"
      >
        <Skeleton className="h-11 w-64" />
        <Skeleton className="h-11 w-full" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (esito.tipo === "piano") {
    return (
      <>
        <DettaglioPianoAlimentare
          piano={esito.piano}
          mostraAzioni={gestionePiano}
          pazienteId={pazienteId}
          percorsoScheda={percorsoScheda}
        />
        <ToastEsito toast={toast} onChiudi={chiudiToast} />
      </>
    );
  }

  if (esito.tipo === "assente") {
    return (
      <div className="flex flex-col items-start gap-4 rounded-xl border bg-card p-6">
        <p className="text-lg">{esito.messaggio}</p>
        {gestionePiano && percorsoScheda && (
          <Link
            href={`${percorsoScheda}/piano-alimentare/nuovo`}
            className={buttonVariants({ className: "h-11 px-4 text-base" })}
          >
            Crea piano alimentare
          </Link>
        )}
      </div>
    );
  }

  return (
    <Avviso
      tipo="errore"
      azione={
        esito.tipo === "errore" ? (
          <Button
            variant="outline"
            className="h-11 px-4 text-[1em]"
            onClick={() => setTentativo((n) => n + 1)}
          >
            Riprova
          </Button>
        ) : undefined
      }
    >
      {esito.messaggio}
    </Avviso>
  );
}
