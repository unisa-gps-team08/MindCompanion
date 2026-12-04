"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ClipboardList, Eye, Plus } from "lucide-react";
import { Avviso } from "@/components/Avviso";
import { SezioneQuestionari } from "@/components/SezioneQuestionari";
import { ToastEsito, type DatiToast } from "@/components/ToastEsito";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  DestinatarioQuestionario,
  RiepilogoQuestionario,
  StatoQuestionario,
} from "@/lib/questionario";

type ElencoQuestionariPazienteProps = {
  /** Endpoint dei questionari del paziente, es. /api/doctor/patients/{id}/questionnaires. */
  endpointApi: string;
  percorsoNuovo: string;
  etichettaCrea: string;
  appenaCreato: boolean;
  /** Pulsante di invio di un questionario in stato "Creato", con il nome del RAD per ogni ruolo. */
  pulsanteInvio: (
    questionario: RiepilogoQuestionario,
    destinatari: readonly DestinatarioQuestionario[],
    onInviato: () => void,
  ) => ReactNode;
  /** Pagina delle risposte di un questionario completato (RF_MD_8); assente se non prevista. */
  percorsoRisposte?: (questionarioId: string) => string;
};

type Stato =
  | { fase: "caricamento" }
  | { fase: "errore"; messaggio: string }
  | {
      fase: "pronto";
      questionari: RiepilogoQuestionario[];
      destinatari: DestinatarioQuestionario[];
    };

type RispostaElenco = {
  questionari?: RiepilogoQuestionario[];
  destinatari?: DestinatarioQuestionario[];
  errore?: string;
};

const nelloStato = (
  questionari: readonly RiepilogoQuestionario[],
  stato: StatoQuestionario,
) => questionari.filter((questionario) => questionario.stato === stato);

// Questionari di un paziente divisi per stato (RF_MD_7, RF_MD_9; comune a RF_NT_3): da qui se ne
// crea uno nuovo e si inviano quelli ancora in stato "Creato".
export function ElencoQuestionariPaziente({
  endpointApi,
  percorsoNuovo,
  etichettaCrea,
  appenaCreato,
  pulsanteInvio,
  percorsoRisposte,
}: ElencoQuestionariPazienteProps) {
  const router = useRouter();
  const percorso = usePathname();
  const [stato, setStato] = useState<Stato>({ fase: "caricamento" });
  const [aggiornamento, setAggiornamento] = useState(0);
  // Il toast scompare da solo: ogni creazione o invio ha la sua conferma.
  const [toast, setToast] = useState<DatiToast | null>(() =>
    appenaCreato
      ? {
          id: Date.now(),
          tipo: "successo",
          messaggio: "Questionario salvato. Ora puoi inviarlo.",
        }
      : null,
  );
  const chiudiToast = useCallback(() => setToast(null), []);

  // Tolto il parametro dall'indirizzo, ricaricando la pagina il toast non ricompare.
  useEffect(() => {
    if (appenaCreato) router.replace(percorso, { scroll: false });
  }, [appenaCreato, percorso, router]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(endpointApi, { cache: "no-store", signal: controller.signal })
      .then(async (risposta) => {
        if (risposta.status === 401) {
          router.replace("/login");
          return;
        }
        const dati = (await risposta
          .json()
          .catch(() => ({}))) as RispostaElenco;
        if (
          !risposta.ok ||
          !Array.isArray(dati.questionari) ||
          !Array.isArray(dati.destinatari)
        ) {
          setStato({
            fase: "errore",
            messaggio: dati.errore ?? "Impossibile caricare i questionari.",
          });
          return;
        }
        setStato({
          fase: "pronto",
          questionari: dati.questionari,
          destinatari: dati.destinatari,
        });
      })
      .catch((errore: unknown) => {
        if (errore instanceof DOMException && errore.name === "AbortError")
          return;
        setStato({
          fase: "errore",
          messaggio:
            "Servizio non raggiungibile, controlla la connessione e riprova.",
        });
      });
    return () => controller.abort();
  }, [endpointApi, aggiornamento, router]);

  function questionarioInviato() {
    setToast({
      id: Date.now(),
      tipo: "successo",
      messaggio: "Questionario inviato: ora è da completare.",
    });
    setAggiornamento((n) => n + 1);
  }

  const destinatari = stato.fase === "pronto" ? stato.destinatari : [];

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={percorsoNuovo}
        className={buttonVariants({
          className: "h-11 self-start px-4 text-base",
        })}
      >
        <Plus aria-hidden="true" />
        {etichettaCrea}
      </Link>

      {stato.fase === "caricamento" && (
        <Skeleton className="h-24 w-full rounded-xl" />
      )}
      {stato.fase === "errore" && (
        <Avviso
          tipo="errore"
          azione={
            <Button
              variant="outline"
              onClick={() => setAggiornamento((n) => n + 1)}
            >
              Riprova
            </Button>
          }
        >
          {stato.messaggio}
        </Avviso>
      )}
      {stato.fase === "pronto" && stato.questionari.length === 0 && (
        <p className="flex items-center gap-2.5 rounded-lg border border-dashed border-border bg-muted/40 px-4 py-5 text-base text-muted-foreground">
          <ClipboardList aria-hidden="true" className="size-5 shrink-0" />
          Nessun questionario per questo paziente.
        </p>
      )}
      {stato.fase === "pronto" && (
        <>
          <SezioneQuestionari
            titolo="Da inviare"
            descrizione="Creati ma non ancora inviati: puoi ancora sceglierne il destinatario."
            questionari={nelloStato(stato.questionari, "CREATO")}
            pulsanteInvio={(questionario) =>
              pulsanteInvio(questionario, destinatari, questionarioInviato)
            }
          />
          <SezioneQuestionari
            titolo="Da completare"
            descrizione="Inviati: il destinatario non li ha ancora compilati e inviati."
            questionari={nelloStato(stato.questionari, "DA_COMPLETARE")}
          />
          <SezioneQuestionari
            titolo="Completati"
            descrizione="Compilati e inviati dal destinatario."
            questionari={nelloStato(stato.questionari, "COMPLETATO")}
            pulsanteInvio={
              percorsoRisposte &&
              ((questionario) => (
                <Link
                  href={percorsoRisposte(questionario.id)}
                  className={buttonVariants({
                    variant: "outline",
                    className: "h-11 px-4 text-base",
                  })}
                >
                  <Eye aria-hidden="true" />
                  Visualizza risposte
                </Link>
              ))
            }
          />
        </>
      )}

      <ToastEsito toast={toast} onChiudi={chiudiToast} />
    </div>
  );
}
