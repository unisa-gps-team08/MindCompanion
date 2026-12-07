"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avviso } from "@/components/Avviso";
import { CreaPianoAlimentareForm } from "@/components/CreaPianoAlimentareForm";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonVariants } from "@/components/ui/button";

type Stato =
  | { tipo: "caricamento" }
  | { tipo: "senzaPiano" }
  | { tipo: "pianoEsistente" }
  | { tipo: "errore"; messaggio: string };

// PaginaCreaPianoAlimentare (RF_NT_1, UC_NT_1): prima di aprire il form verifica con l'API del
// piano che il paziente sia associato al nutrizionista e non abbia già un piano, così l'errore
// non arriva solo alla pubblicazione.
export function PaginaCreaPianoAlimentare({
  pazienteId,
}: {
  pazienteId: string;
}) {
  const router = useRouter();
  const [stato, setStato] = useState<Stato>({ tipo: "caricamento" });
  const percorsoPiano = `/nutrizionista/pazienti/${encodeURIComponent(pazienteId)}/piano-alimentare`;

  useEffect(() => {
    const controller = new AbortController();
    fetch(
      `/api/nutritionist/patients/${encodeURIComponent(pazienteId)}/meal-plan`,
      { cache: "no-store", signal: controller.signal },
    )
      .then(async (risposta) => {
        if (risposta.status === 401) {
          router.replace("/login");
          return;
        }
        const dati = (await risposta.json().catch(() => ({}))) as {
          pianoAssente?: boolean;
          errore?: string;
        };
        if (risposta.ok) setStato({ tipo: "pianoEsistente" });
        else if (risposta.status === 404 && dati.pianoAssente === true)
          setStato({ tipo: "senzaPiano" });
        else
          setStato({
            tipo: "errore",
            messaggio:
              dati.errore ?? "Impossibile aprire la creazione del piano.",
          });
      })
      .catch((errore: unknown) => {
        if (errore instanceof DOMException && errore.name === "AbortError")
          return;
        setStato({
          tipo: "errore",
          messaggio:
            "Servizio non raggiungibile, controlla la connessione e riprova.",
        });
      });
    return () => {
      controller.abort();
      // Con cacheComponents Next conserva la pagina nascosta quando si esce: tornando su
      // "Crea piano alimentare" (link o tasto Indietro) il form deve ripartire vuoto
      // (UC_NT_1, 7.a2), quindi lo si smonta e si ricontrolla lo stato del piano.
      setStato({ tipo: "caricamento" });
    };
  }, [pazienteId, router]);

  if (stato.tipo === "caricamento") {
    return (
      <div
        aria-busy="true"
        aria-label="Caricamento del form"
        className="flex flex-col gap-4"
      >
        <Skeleton className="h-11 w-full" />
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      </div>
    );
  }
  if (stato.tipo === "errore")
    return <Avviso tipo="errore">{stato.messaggio}</Avviso>;
  if (stato.tipo === "pianoEsistente") {
    return (
      <div className="flex flex-col items-start gap-4">
        <Avviso tipo="informazione">
          Il paziente ha già un piano alimentare. Per cambiarlo usa Modifica
          piano alimentare.
        </Avviso>
        <Link
          href={percorsoPiano}
          className={buttonVariants({ className: "h-11 px-5 text-base" })}
        >
          Apri piano alimentare
        </Link>
      </div>
    );
  }
  return <CreaPianoAlimentareForm pazienteId={pazienteId} />;
}
