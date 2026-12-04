"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avviso } from "@/components/Avviso";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  DestinatarioQuestionario,
  RisposteQuestionario as DatiRisposte,
} from "@/lib/questionario";

type Stato =
  | { fase: "caricamento" }
  | { fase: "errore"; messaggio: string }
  | { fase: "pronto"; questionario: DatiRisposte };

const FORMATO_DATA = new Intl.DateTimeFormat("it-IT", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
const formattaData = (iso: string | null) =>
  iso ? FORMATO_DATA.format(new Date(iso)) : "—";

function nomeDestinatario(destinatario: DestinatarioQuestionario) {
  const ruolo = destinatario.ruolo === "TUTORE" ? "tutore" : "paziente";
  return `${destinatario.cognome} ${destinatario.nome} (${ruolo})`;
}

function eRisposteQuestionario(dati: unknown): dati is DatiRisposte {
  if (typeof dati !== "object" || dati === null) return false;
  const candidato = dati as Record<string, unknown>;
  return (
    Array.isArray(candidato.domande) &&
    Array.isArray(candidato.risposte) &&
    Array.isArray(candidato.destinatari)
  );
}

// Risposte definitive di un questionario completato, in sola lettura (RF_MD_8; riusabile per il
// questionario alimentare, RF_NT_2). L'API non restituisce mai la bozza: un questionario ancora
// da completare arriva come errore 409 con il suo messaggio.
export function RisposteQuestionario({ endpointApi }: { endpointApi: string }) {
  const router = useRouter();
  const [stato, setStato] = useState<Stato>({ fase: "caricamento" });
  const [tentativo, setTentativo] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(endpointApi, { cache: "no-store", signal: controller.signal })
      .then(async (risposta) => {
        if (risposta.status === 401) {
          router.replace("/login");
          return;
        }
        const dati: unknown = await risposta.json().catch(() => null);
        if (risposta.ok && eRisposteQuestionario(dati)) {
          setStato({ fase: "pronto", questionario: dati });
          return;
        }
        const errore =
          typeof dati === "object" && dati !== null && "errore" in dati
            ? dati.errore
            : null;
        setStato({
          fase: "errore",
          messaggio:
            typeof errore === "string"
              ? errore
              : "Impossibile caricare le risposte.",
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
  }, [endpointApi, tentativo, router]);

  if (stato.fase === "caricamento")
    return <Skeleton className="h-40 w-full rounded-xl" />;
  if (stato.fase === "errore")
    return (
      <Avviso
        tipo="errore"
        azione={
          <Button
            variant="outline"
            onClick={() => setTentativo((n) => n + 1)}
          >
            Riprova
          </Button>
        }
      >
        {stato.messaggio}
      </Avviso>
    );

  const { questionario } = stato;
  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-xl border border-border bg-card p-4 text-base shadow-xs">
        <dt className="font-medium">Inviato il</dt>
        <dd>{formattaData(questionario.dataInvio)}</dd>
        <dt className="font-medium">Completato il</dt>
        <dd>{formattaData(questionario.dataCompletamento)}</dd>
        <dt className="font-medium">Destinatari</dt>
        <dd>
          {questionario.destinatari.length > 0
            ? questionario.destinatari.map(nomeDestinatario).join(", ")
            : "—"}
        </dd>
      </dl>

      <ol className="flex flex-col gap-4">
        {questionario.domande.map((domanda, indice) => {
          const testoRisposta = questionario.risposte[indice] ?? "";
          return (
            <li
              key={indice}
              className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 shadow-xs"
            >
              <p className="text-base font-semibold">
                {indice + 1}. {domanda.testo}
                {domanda.obbligatoria && (
                  <span className="text-muted-foreground"> (obbligatoria)</span>
                )}
              </p>
              {domanda.opzioni && (
                <p className="text-sm text-muted-foreground">
                  Scelta tra: {domanda.opzioni.join(", ")}
                </p>
              )}
              {testoRisposta ? (
                <p className="whitespace-pre-wrap text-base">{testoRisposta}</p>
              ) : (
                <p className="text-base text-muted-foreground italic">
                  Nessuna risposta
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
