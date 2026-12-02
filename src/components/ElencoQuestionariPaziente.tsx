"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ClipboardList, Plus } from "lucide-react";
import { Avviso } from "@/components/Avviso";
import { InviaQuestionarioButton } from "@/components/InviaQuestionarioButton";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ETICHETTE_STATO_QUESTIONARIO,
  type DestinatarioQuestionario,
  type RiepilogoQuestionario,
} from "@/lib/questionario";

type ElencoQuestionariPazienteProps = {
  /** Endpoint dei questionari del paziente, es. /api/doctor/patients/{id}/questionnaires. */
  endpointApi: string;
  percorsoNuovo: string;
  etichettaCrea: string;
  appenaCreato: boolean;
};

type Stato =
  | { fase: "caricamento" }
  | { fase: "errore"; messaggio: string }
  | { fase: "pronto"; questionari: RiepilogoQuestionario[]; destinatari: DestinatarioQuestionario[] };

type RispostaElenco = {
  questionari?: RiepilogoQuestionario[];
  destinatari?: DestinatarioQuestionario[];
  errore?: string;
};

const FORMATO_DATA = new Intl.DateTimeFormat("it-IT", { day: "2-digit", month: "2-digit", year: "numeric" });
const formattaData = (iso: string) => FORMATO_DATA.format(new Date(iso));

function descrizioneDate(questionario: RiepilogoQuestionario) {
  const parti = [`creato il ${formattaData(questionario.dataCreazione)}`];
  if (questionario.dataInvio) parti.push(`inviato il ${formattaData(questionario.dataInvio)}`);
  if (questionario.dataCompletamento) parti.push(`completato il ${formattaData(questionario.dataCompletamento)}`);
  return parti.join(", ");
}

// Questionari di un paziente con stato e date (RF_MD_7, RF_MD_9; comune a RF_NT_3): da qui se ne
// crea uno nuovo e si inviano quelli ancora in stato "Creato".
export function ElencoQuestionariPaziente({ endpointApi, percorsoNuovo, etichettaCrea, appenaCreato }: ElencoQuestionariPazienteProps) {
  const router = useRouter();
  const [stato, setStato] = useState<Stato>({ fase: "caricamento" });
  const [aggiornamento, setAggiornamento] = useState(0);
  const [inviato, setInviato] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(endpointApi, { cache: "no-store", signal: controller.signal })
      .then(async (risposta) => {
        if (risposta.status === 401) {
          router.replace("/login");
          return;
        }
        const dati = (await risposta.json().catch(() => ({}))) as RispostaElenco;
        if (!risposta.ok || !Array.isArray(dati.questionari) || !Array.isArray(dati.destinatari)) {
          setStato({ fase: "errore", messaggio: dati.errore ?? "Impossibile caricare i questionari." });
          return;
        }
        setStato({ fase: "pronto", questionari: dati.questionari, destinatari: dati.destinatari });
      })
      .catch((errore: unknown) => {
        if (errore instanceof DOMException && errore.name === "AbortError") return;
        setStato({ fase: "errore", messaggio: "Servizio non raggiungibile, controlla la connessione e riprova." });
      });
    return () => controller.abort();
  }, [endpointApi, aggiornamento, router]);

  return (
    <div className="flex flex-col gap-5">
      <Link href={percorsoNuovo} className={buttonVariants({ className: "h-11 self-start px-4 text-base" })}>
        <Plus aria-hidden="true" />
        {etichettaCrea}
      </Link>

      {appenaCreato && !inviato && (
        <Avviso tipo="successo">Questionario salvato. Ora puoi inviarlo al destinatario.</Avviso>
      )}
      {inviato && <Avviso tipo="successo">Questionario inviato: ora è da completare.</Avviso>}

      {stato.fase === "caricamento" && <Skeleton className="h-24 w-full rounded-xl" />}
      {stato.fase === "errore" && (
        <Avviso tipo="errore" azione={<Button variant="outline" onClick={() => setAggiornamento((n) => n + 1)}>Riprova</Button>}>
          {stato.messaggio}
        </Avviso>
      )}
      {stato.fase === "pronto" && stato.questionari.length === 0 && (
        <p className="flex items-center gap-2.5 rounded-lg border border-dashed border-border bg-muted/40 px-4 py-5 text-base text-muted-foreground">
          <ClipboardList aria-hidden="true" className="size-5 shrink-0" />
          Nessun questionario per questo paziente.
        </p>
      )}
      {stato.fase === "pronto" && stato.questionari.length > 0 && (
        <ul className="flex flex-col gap-3">
          {stato.questionari.map((questionario) => (
            <li key={questionario.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-xs">
              <div className="flex flex-col gap-1">
                <span className="text-base font-semibold">
                  {questionario.numeroDomande} {questionario.numeroDomande === 1 ? "domanda" : "domande"}
                  <span className="ml-3 rounded-full bg-secondary px-2.5 py-0.5 text-sm font-medium text-secondary-foreground">
                    {ETICHETTE_STATO_QUESTIONARIO[questionario.stato]}
                  </span>
                </span>
                <span className="text-sm text-muted-foreground">{descrizioneDate(questionario)}</span>
              </div>
              {questionario.stato === "CREATO" && (
                <InviaQuestionarioButton
                  endpointInvio={`${endpointApi}/${questionario.id}/send`}
                  destinatari={stato.destinatari}
                  onInviato={() => {
                    setInviato(true);
                    setAggiornamento((n) => n + 1);
                  }}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
