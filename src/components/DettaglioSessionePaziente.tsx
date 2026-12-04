"use client";

import Link from "next/link";
import { CircleCheckIcon, CircleHelpIcon, CircleXIcon } from "lucide-react";
import {
  CaricamentoPaziente,
  ErrorePaziente,
} from "@/components/StatoPaginaPaziente";
import { buttonVariants } from "@/components/ui/button";
import { useCaricaDatiPaziente } from "@/hooks/useCaricaDatiPaziente";
import {
  formattaDataSessione,
  formattaEsitoEsercizio,
  formattaStatoSessione,
  type EsercizioDettaglioSessione,
  type EsitoEsercizioSessione,
  type RispostaDettaglioSessione,
} from "@/lib/andamento";
import { cn } from "@/lib/utils";

const PERCORSO_STORICO = "/paziente/andamento";

// Giusto e sbagliato si distinguono per icona e parola, non solo per colore.
const STILE_ESITO: Readonly<
  Record<EsitoEsercizioSessione, { classe: string; icona: typeof CircleXIcon }>
> = {
  CORRETTA: {
    classe: "border-success/50 text-success",
    icona: CircleCheckIcon,
  },
  ERRATA: {
    classe: "border-destructive/50 text-destructive",
    icona: CircleXIcon,
  },
  NON_SVOLTO: {
    classe: "border-border text-muted-foreground",
    icona: CircleHelpIcon,
  },
};

function SchedaEsercizio({
  esercizio,
  numero,
}: {
  esercizio: EsercizioDettaglioSessione;
  numero: number;
}) {
  const { classe, icona: Icona } = STILE_ESITO[esercizio.esito];
  return (
    <li
      className={cn(
        "flex flex-col gap-2 rounded-2xl border-2 bg-card p-5",
        classe,
      )}
    >
      <p className="flex items-center gap-2 text-xl font-bold">
        <Icona aria-hidden="true" className="size-6 shrink-0" />
        {numero}. {formattaEsitoEsercizio(esercizio.esito)}
      </p>
      <p className="text-lg text-foreground">{esercizio.quesito}</p>
      {esercizio.stimolo && (
        <p className="text-lg text-foreground">{esercizio.stimolo}</p>
      )}
      {esercizio.rispostaData !== null && (
        <p className="text-lg text-foreground">
          La tua risposta: <strong>{esercizio.rispostaData}</strong>
          {esercizio.tentativi > 1 &&
            ` (dopo ${esercizio.tentativi} tentativi)`}
        </p>
      )}
    </li>
  );
}

/**
 * Dettaglio di una sessione (RF_PZ_2, SC_PZ_4): per ogni esercizio la risposta data e se era
 * giusta o sbagliata. Unica azione principale: tornare allo storico (RNF_USA_6).
 */
export function DettaglioSessionePaziente({
  sessioneId,
}: {
  sessioneId: string;
}) {
  const { esito, riprova } = useCaricaDatiPaziente<RispostaDettaglioSessione>(
    `/api/patient/sessions/${encodeURIComponent(sessioneId)}`,
  );

  if (esito.fase === "caricamento") return <CaricamentoPaziente />;

  const tornaIndietro = (
    <Link
      href={PERCORSO_STORICO}
      className={buttonVariants({ size: "lg", className: "h-14 text-lg" })}
    >
      Torna alle sessioni
    </Link>
  );

  if (esito.fase !== "pronto") {
    return (
      <div className="flex flex-col gap-6">
        <ErrorePaziente
          messaggio={
            esito.fase === "non-trovato"
              ? "Questa sessione non esiste."
              : esito.messaggio
          }
          onRiprova={esito.fase === "errore" ? riprova : undefined}
        />
        {tornaIndietro}
      </div>
    );
  }

  const { sessione, esercizi } = esito.dati;
  return (
    <div className="flex flex-col gap-6">
      <p className="text-xl text-foreground">
        {formattaDataSessione(sessione.data)} ·{" "}
        {formattaStatoSessione(sessione.stato)}
        {sessione.punteggio !== null && (
          <>
            {" "}
            · Punteggio <strong>{sessione.punteggio}%</strong>
          </>
        )}
      </p>
      <ul className="flex flex-col gap-3">
        {esercizi.map((esercizio, indice) => (
          <SchedaEsercizio
            key={esercizio.id}
            esercizio={esercizio}
            numero={indice + 1}
          />
        ))}
      </ul>
      {tornaIndietro}
    </div>
  );
}
