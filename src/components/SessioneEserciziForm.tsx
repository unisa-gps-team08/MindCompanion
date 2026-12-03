"use client";

import Link from "next/link";
import { RotateCcwIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Avviso } from "@/components/Avviso";
import { DialogConfermaUscita, MessaggioConfermaDialog } from "@/components/DialoghiSessione";
import { FaseMemorizzazione } from "@/components/FaseMemorizzazione";
import { CardSequenzaCompletata, SchedaEsercizio } from "@/components/SchedaEsercizio";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  chiamaApiSessione,
  leggiHandoffSessione,
  type EsercizioSanitizzato,
  type RispostaAvvioSessione,
  type RispostaCompletamentoSessione,
  type RispostaInterruzioneSessione,
  type RispostaInvioRisposta,
  type TentativoRisposta,
} from "@/lib/sessioneStimolazione";

type StatoSessioneLocale = {
  sessioneId: string;
  totale: number;
  indice: number;
  sequenzaCompletata: boolean;
  esercizio: EsercizioSanitizzato | null;
};

type ErroreAvvio = { messaggio: string; bloccante: boolean };
type FeedbackBanner = { tipo: "successo" | "informazione"; testo: string };
type AvvisoRete = { tipo: "offline" | "ripristino"; testo: string };
type InvioPendente = {
  sessioneId: string;
  esercizioId: string;
  rispostaData: string;
  tentativo: TentativoRisposta;
};

const MESSAGGIO_OFFLINE = "Connessione interrotta, risposte confermate salvate";

function isGiaCompletata409(
  dati: unknown,
): { punteggio: number; totale?: number } | null {
  if (typeof dati !== "object" || dati === null) return null;
  const record = dati as Record<string, unknown>;
  if (record.giaCompletata !== true) return null;
  return {
    punteggio: typeof record.punteggio === "number" ? record.punteggio : 0,
    totale: typeof record.totale === "number" ? record.totale : undefined,
  };
}

// Boundary SessioneEserciziForm (SD_UC_PZ_1 Moduli 2-3): esegue esercizi, aiuti progressivi,
// persistenza su disconnessione con retry idempotente (E1.1-E1.2) e chiusura sessione.
export function SessioneEserciziForm() {
  const router = useRouter();
  const [tentativoAvvio, setTentativoAvvio] = useState(0);
  const [sessione, setSessione] = useState<StatoSessioneLocale | null>(null);
  const [erroreAvvio, setErroreAvvio] = useState<ErroreAvvio | null>(null);
  const [rispostaSelezionata, setRispostaSelezionata] = useState<string | null>(null);
  const [memorizzati, setMemorizzati] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);
  const [avvisoRete, setAvvisoRete] = useState<AvvisoRete | null>(null);
  const [invioInSospeso, setInvioInSospeso] = useState<InvioPendente | null>(null);
  const [inCorso, setInCorso] = useState<"risposta" | "uscita" | "completamento" | null>(null);
  const [dialogUscitaAperto, setDialogUscitaAperto] = useState(false);
  const [erroreUscita, setErroreUscita] = useState<string | null>(null);
  const [completamento, setCompletamento] = useState<{ punteggio: number; totale: number } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function inizializza() {
      if (tentativoAvvio === 0) {
        const handoff = leggiHandoffSessione();
        if (handoff) {
          setSessione(handoff);
          setErroreAvvio(null);
          return;
        }
      }
      try {
        const esito = await chiamaApiSessione<RispostaAvvioSessione>("/api/patient/sessions", {
          signal: controller.signal,
          errorePredefinito: "Impossibile avviare la sessione in questo momento.",
        });
        if (esito.stato === "non_autenticato") {
          router.replace("/login");
          return;
        }
        if (esito.stato === "ok") {
          setSessione(esito.dati);
          setErroreAvvio(null);
          return;
        }
        setErroreAvvio(
          esito.stato === "errore"
            ? { messaggio: esito.messaggio, bloccante: esito.bloccante }
            : { messaggio: "Connessione interrotta, sessione non ancora pronta.", bloccante: false },
        );
      } catch (errore: unknown) {
        if (!(errore instanceof DOMException && errore.name === "AbortError")) {
          setErroreAvvio({ messaggio: "Connessione interrotta, sessione non ancora pronta.", bloccante: false });
        }
      }
    }
    void inizializza();
    return () => controller.abort();
  }, [router, tentativoAvvio]);

  async function inviaRisposta(pendente: InvioPendente) {
    if (inCorso) return;
    setInCorso("risposta");
    const esito = await chiamaApiSessione<RispostaInvioRisposta>(
      `/api/patient/sessions/${encodeURIComponent(pendente.sessioneId)}/answers`,
      {
        body: {
          esercizioId: pendente.esercizioId,
          rispostaData: pendente.rispostaData,
          tentativo: pendente.tentativo,
        },
        errorePredefinito: "Non è stato possibile salvare la risposta. Riprova.",
      },
    );
    setInCorso(null);

    if (esito.stato === "non_autenticato") {
      router.replace("/login");
      return;
    }
    if (esito.stato === "rete" || (esito.stato === "errore" && esito.status >= 500)) {
      setInvioInSospeso(pendente);
      setAvvisoRete({ tipo: "offline", testo: MESSAGGIO_OFFLINE });
      return;
    }
    if (esito.stato === "errore") {
      setInvioInSospeso(null);
      setAvvisoRete({ tipo: "offline", testo: esito.messaggio });
      return;
    }

    const dati = esito.dati;
    setInvioInSospeso(null);
    setAvvisoRete((prec) => (prec?.tipo === "offline" ? null : prec));
    setRispostaSelezionata(null);

    if (dati.esito === "AIUTO") {
      setFeedback(null);
      setSessione((prec) =>
        prec?.esercizio
          ? {
              ...prec,
              esercizio: {
                ...prec.esercizio,
                livelloAiuto: dati.livelloAiuto,
                aiuti: dati.aiuto ? [...prec.esercizio.aiuti, dati.aiuto] : prec.esercizio.aiuti,
              },
            }
          : prec,
      );
      return;
    }

    if (dati.feedback) {
      setFeedback({
        tipo: dati.esito === "CORRETTA" ? "successo" : "informazione",
        testo: dati.feedback,
      });
    }
    setSessione((prec) =>
      prec
        ? {
            ...prec,
            totale: dati.totale,
            indice: dati.indice,
            sequenzaCompletata: dati.sequenzaCompletata,
            esercizio: dati.prossimoEsercizio,
          }
        : prec,
    );
  }

  const statoReteRef = useRef({ sessione, erroreAvvio, invioInSospeso, inCorso, inviaRisposta });
  useEffect(() => {
    statoReteRef.current = { sessione, erroreAvvio, invioInSospeso, inCorso, inviaRisposta };
  });

  useEffect(() => {
    const allaDisconnessione = () =>
      setAvvisoRete({ tipo: "offline", testo: MESSAGGIO_OFFLINE });
    const alRipristino = () => {
      const { sessione: s, erroreAvvio: e, invioInSospeso: p, inCorso: c, inviaRisposta: invia } =
        statoReteRef.current;
      if (p) {
        setAvvisoRete({ tipo: "ripristino", testo: "Connessione ristabilita: riprendi dall'esercizio corrente" });
        if (!c) void invia(p);
      } else if (s?.sequenzaCompletata) {
        setAvvisoRete({ tipo: "ripristino", testo: "Connessione ristabilita: premi nuovamente Concludi sessione" });
      } else if (s) {
        setAvvisoRete({ tipo: "ripristino", testo: "Connessione ristabilita: riprendi dall'esercizio corrente" });
      } else if (e && !e.bloccante) {
        setAvvisoRete({ tipo: "ripristino", testo: "Connessione ristabilita: premi nuovamente Riprova" });
      }
    };
    window.addEventListener("offline", allaDisconnessione);
    window.addEventListener("online", alRipristino);
    return () => {
      window.removeEventListener("offline", allaDisconnessione);
      window.removeEventListener("online", alRipristino);
    };
  }, []);

  function gestisciConferma() {
    if (!sessione?.esercizio || !rispostaSelezionata || inCorso) return;
    void inviaRisposta({
      sessioneId: sessione.sessioneId,
      esercizioId: sessione.esercizio.id,
      rispostaData: rispostaSelezionata,
      tentativo: (sessione.esercizio.livelloAiuto + 1) as TentativoRisposta,
    });
  }

  async function gestisciConfermaUscita() {
    if (!sessione || inCorso) return;
    setInCorso("uscita");
    setErroreUscita(null);
    const esito = await chiamaApiSessione<RispostaInterruzioneSessione>(
      `/api/patient/sessions/${encodeURIComponent(sessione.sessioneId)}/interrupt`,
      { errorePredefinito: "Impossibile uscire ora, riprova." },
    );
    setInCorso(null);
    if (esito.stato === "non_autenticato") return router.replace("/login");
    if (esito.stato === "ok") {
      setDialogUscitaAperto(false);
      router.push("/paziente");
      return;
    }
    setErroreUscita(esito.stato === "errore" ? esito.messaggio : `${MESSAGGIO_OFFLINE}. Riprova.`);
  }

  async function gestisciConcludiSessione() {
    if (!sessione || inCorso) return;
    setInCorso("completamento");
    const esito = await chiamaApiSessione<RispostaCompletamentoSessione>(
      `/api/patient/sessions/${encodeURIComponent(sessione.sessioneId)}/complete`,
      { errorePredefinito: "Salvataggio non riuscito, riprova." },
    );
    setInCorso(null);
    if (esito.stato === "non_autenticato") return router.replace("/login");

    const giaCompletata = esito.stato === "errore" && esito.status === 409 ? isGiaCompletata409(esito.dati) : null;
    if (esito.stato === "ok" || giaCompletata) {
      setAvvisoRete(null);
      setCompletamento({
        punteggio: esito.stato === "ok" ? esito.dati.punteggio : (giaCompletata?.punteggio ?? 0),
        totale: esito.stato === "ok" ? esito.dati.totale : (giaCompletata?.totale ?? sessione.totale),
      });
      return;
    }
    setAvvisoRete({
      tipo: "offline",
      testo: esito.stato === "errore" && esito.status < 500 ? esito.messaggio : MESSAGGIO_OFFLINE,
    });
  }

  if (!sessione && !erroreAvvio) {
    return (
      <div aria-busy="true" aria-label="Preparazione esercizi in corso" className="flex flex-col gap-5">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    );
  }

  if (erroreAvvio) {
    return (
      <div className="flex flex-col gap-4">
        {avvisoRete && <Avviso tipo="informazione" className="text-lg text-foreground">{avvisoRete.testo}</Avviso>}
        <Avviso
          tipo="errore"
          className="text-lg"
          azione={
            erroreAvvio.bloccante ? (
              <Link href="/paziente" className={buttonVariants({ variant: "outline", className: "h-12 px-5 text-lg font-semibold text-foreground" })}>
                Torna alla home
              </Link>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => { setErroreAvvio(null); setAvvisoRete(null); setTentativoAvvio((n) => n + 1); }}
                className="h-12 gap-2 px-5 text-lg font-semibold text-foreground"
              >
                <RotateCcwIcon aria-hidden="true" className="size-5" />
                Riprova
              </Button>
            )
          }
        >
          {erroreAvvio.messaggio}
        </Avviso>
      </div>
    );
  }

  if (!sessione) return null;
  const esercizio = sessione.esercizio;
  const mostraMemorizzazione =
    esercizio !== null &&
    esercizio.memorizzazione !== undefined &&
    esercizio.livelloAiuto === 0 &&
    !memorizzati.includes(esercizio.id);

  return (
    <div className="flex flex-col gap-5">
      {avvisoRete && (
        <Avviso
          tipo={avvisoRete.tipo === "ripristino" ? "informazione" : "errore"}
          className="text-lg text-foreground"
          azione={
            invioInSospeso ? (
              <Button type="button" variant="outline" disabled={inCorso !== null} onClick={() => void inviaRisposta(invioInSospeso)} className="h-12 gap-2 px-5 text-lg font-semibold text-foreground">
                <RotateCcwIcon aria-hidden="true" className="size-5" />
                Riprova
              </Button>
            ) : undefined
          }
        >
          {avvisoRete.testo}
        </Avviso>
      )}
      {feedback && <Avviso tipo={feedback.tipo} className="text-lg font-semibold text-foreground">{feedback.testo}</Avviso>}

      {sessione.sequenzaCompletata || !esercizio ? (
        <CardSequenzaCompletata totale={sessione.totale} inCorso={inCorso === "completamento"} onConcludi={() => void gestisciConcludiSessione()} />
      ) : mostraMemorizzazione && esercizio.memorizzazione ? (
        <FaseMemorizzazione
          key={esercizio.id}
          memorizzazione={esercizio.memorizzazione}
          indice={sessione.indice}
          totale={sessione.totale}
          area={esercizio.area}
          livelloDifficolta={esercizio.livelloDifficolta}
          onCompletata={() => setMemorizzati((p) => (p.includes(esercizio.id) ? p : [...p, esercizio.id]))}
          onRichiediUscita={() => { setErroreUscita(null); setDialogUscitaAperto(true); }}
        />
      ) : (
        <SchedaEsercizio
          esercizio={esercizio}
          indice={sessione.indice}
          totale={sessione.totale}
          rispostaSelezionata={rispostaSelezionata}
          onSelezionaRisposta={(v) => { setRispostaSelezionata(v); if (avvisoRete?.tipo === "ripristino") setAvvisoRete(null); }}
          onConferma={gestisciConferma}
          onRichiediUscita={() => { setErroreUscita(null); setDialogUscitaAperto(true); }}
          inInvio={inCorso === "risposta"}
          disabilitato={invioInSospeso !== null}
        />
      )}

      <DialogConfermaUscita
        aperto={dialogUscitaAperto}
        onCambiaApertura={(aperto) => { if (inCorso !== "uscita") setDialogUscitaAperto(aperto); }}
        inCorso={inCorso === "uscita"}
        errore={erroreUscita}
        onConfermaUscita={() => void gestisciConfermaUscita()}
      />
      <MessaggioConfermaDialog
        aperto={completamento !== null}
        punteggio={completamento?.punteggio ?? 0}
        totale={completamento?.totale ?? sessione.totale}
        onChiudi={() => router.push("/paziente")}
      />
    </div>
  );
}
