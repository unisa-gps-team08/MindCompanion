"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avviso } from "@/components/Avviso";
import { SezioneQuestionari } from "@/components/SezioneQuestionari";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ETICHETTE_TIPO_QUESTIONARIO,
  type RiepilogoQuestionario,
} from "@/lib/questionario";

type ElencoQuestionariTutoreProps = {
  pazienteId: string;
  /** Scheda del paziente, a cui riporta il collegamento in caso di accesso negato. */
  percorsoScheda: string;
  /** Base delle pagine di compilazione: il collegamento di un questionario è `<base>/<id>`. */
  percorsoBaseQuestionari: string;
};

type Stato = { chiave: string; questionari: RiepilogoQuestionario[]; errore: string | null; accessoNegato: boolean };

// Questionari medici (RF_TT_8, UI_TT_1) e alimentari (RF_TT_5) inviati al tutore per il paziente:
// quelli da compilare sono in evidenza, con il pulsante coerente al tipo di questionario.
function etichettaCompilazione(questionario: RiepilogoQuestionario) {
  return questionario.tipo === "QUESTIONARIO_ALIMENTARE"
    ? "Compila Questionario Alimentare"
    : "Compila Questionario Medico";
}

function BadgeTipoQuestionario({ questionario }: { questionario: RiepilogoQuestionario }) {
  return (
    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
      {ETICHETTE_TIPO_QUESTIONARIO[questionario.tipo]}
    </span>
  );
}

export function ElencoQuestionariTutore({ pazienteId, percorsoScheda, percorsoBaseQuestionari }: ElencoQuestionariTutoreProps) {
  const router = useRouter();
  const [tentativo, setTentativo] = useState(0);
  const [stato, setStato] = useState<Stato>({ chiave: "", questionari: [], errore: null, accessoNegato: false });

  const chiaveRichiesta = `${pazienteId}|${tentativo}`;

  useEffect(() => {
    const controller = new AbortController();

    async function carica() {
      try {
        const risposta = await fetch(`/api/guardian/patients/${encodeURIComponent(pazienteId)}/questionnaires`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (risposta.status === 401) {
          router.replace("/login");
          return;
        }
        const dati = (await risposta.json().catch(() => ({}))) as { questionari?: RiepilogoQuestionario[]; errore?: string };
        setStato({
          chiave: chiaveRichiesta,
          questionari: risposta.ok && Array.isArray(dati.questionari) ? dati.questionari : [],
          errore: risposta.ok ? null : (dati.errore ?? "Impossibile caricare i questionari."),
          accessoNegato: risposta.status === 403,
        });
      } catch (errore: unknown) {
        if (errore instanceof DOMException && errore.name === "AbortError") return;
        setStato({
          chiave: chiaveRichiesta,
          questionari: [],
          errore: "Servizio non raggiungibile, controlla la connessione e riprova.",
          accessoNegato: false,
        });
      }
    }

    void carica();
    return () => controller.abort();
  }, [chiaveRichiesta, pazienteId, router]);

  if (stato.chiave !== chiaveRichiesta) return <Skeleton className="h-40 w-full rounded-xl" />;

  if (stato.errore) {
    return (
      <Avviso
        tipo="errore"
        azione={
          stato.accessoNegato ? (
            <Link href={percorsoScheda} className={buttonVariants({ variant: "outline", className: "h-11 px-4 text-base" })}>
              Torna alla scheda
            </Link>
          ) : (
            <Button variant="outline" className="h-11 px-4 text-base" onClick={() => setTentativo((n) => n + 1)}>
              Riprova
            </Button>
          )
        }
      >
        {stato.errore}
      </Avviso>
    );
  }

  const daCompilare = stato.questionari.filter((questionario) => questionario.stato === "DA_COMPLETARE");
  const completati = stato.questionari.filter((questionario) => questionario.stato === "COMPLETATO");

  if (stato.questionari.length === 0) {
    return (
      <Avviso tipo="informazione">
        Non ci sono ancora questionari inviati dal medico o dal nutrizionista per questo paziente.
      </Avviso>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <SezioneQuestionari
        titolo="Da compilare"
        descrizione="Il medico o il nutrizionista ti ha inviato questi questionari: compilali e invia le risposte."
        questionari={daCompilare}
        badge={(questionario) => <BadgeTipoQuestionario questionario={questionario} />}
        pulsanteInvio={(questionario) => (
          <Link href={`${percorsoBaseQuestionari}/${encodeURIComponent(questionario.id)}`} className={buttonVariants({ className: "h-11 px-4 text-base" })}>
            {etichettaCompilazione(questionario)}
          </Link>
        )}
      />
      <SezioneQuestionari
        titolo="Completati"
        descrizione="Questionari già inviati: non si possono più modificare."
        questionari={completati}
        badge={(questionario) => <BadgeTipoQuestionario questionario={questionario} />}
        pulsanteInvio={(questionario) => (
          <Link href={`${percorsoBaseQuestionari}/${encodeURIComponent(questionario.id)}`} className={buttonVariants({ variant: "outline", className: "h-11 px-4 text-base" })}>
            Visualizza
          </Link>
        )}
      />
    </div>
  );
}
