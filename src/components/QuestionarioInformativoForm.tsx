"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Avviso } from "@/components/Avviso";
import { ConfermaUscitaQuestionario } from "@/components/ConfermaUscitaQuestionario";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  INTERVALLO_BOZZA_AUTOMATICA_MS,
  MAX_LUNGHEZZA_RISPOSTA,
  MESSAGGIO_GIA_COMPLETATO,
  validaRisposte,
  type ErroriRisposte,
  type QuestionarioDaCompilare,
} from "@/lib/compilazioneQuestionario";
import { ETICHETTE_TIPO_QUESTIONARIO } from "@/lib/questionario";

type QuestionarioInformativoFormProps = {
  questionarioId: string;
  /** Elenco dei questionari del paziente, dove si torna dopo l'invio. */
  percorsoElenco: string;
  /** Endpoint del destinatario; di default quello del tutore (RF_TT_8, RF_TT_5). */
  baseApi?: string;
  /** Testo del collegamento a percorsoElenco. */
  etichettaElenco?: string;
  /** Mostra "Chiudi" con la conferma di uscita, che salva la bozza prima di uscire (RF_PZ_4, 4.a1-4.a4). */
  confermaUscita?: boolean;
  /** Mostra titolo e descrizione in base al tipo di questionario caricato (medico o alimentare). */
  mostraIntestazioneTipo?: boolean;
};

type Problema = { messaggio: string; accessoNegato: boolean };
type RispostaApi = { questionario?: QuestionarioDaCompilare; errore?: string; campi?: ErroriRisposte };

const CLASSE_CAMPO =
  "rounded-lg border border-input bg-background px-3.5 py-2 text-lg shadow-xs outline-none focus-visible:border-foreground/60 focus-visible:ring-3 focus-visible:ring-ring/40 aria-invalid:border-red-700 read-only:bg-muted";

const FORMATO_DATA = new Intl.DateTimeFormat("it-IT", { day: "2-digit", month: "2-digit", year: "numeric" });
const FORMATO_ORA = new Intl.DateTimeFormat("it-IT", { hour: "2-digit", minute: "2-digit" });

function messaggioErrori(errori: ErroriRisposte) {
  const numero = Object.keys(errori).length;
  return `Il questionario non è stato inviato: ${numero} ${numero === 1 ? "risposta" : "risposte"} da correggere.`;
}

// Compilazione di un questionario da parte del destinatario: informativo del tutore (RF_TT_8,
// UI_TT_1) e, con baseApi del paziente, alimentare (RF_PZ_4). Bozza salvata a mano o in
// automatico (RNF_AFF_2), invio con controllo dei campi obbligatori, sola lettura dopo l'invio.
export function QuestionarioInformativoForm({
  questionarioId,
  percorsoElenco,
  baseApi = "/api/guardian/questionnaires",
  etichettaElenco = "Torna ai questionari",
  confermaUscita = false,
  mostraIntestazioneTipo = false,
}: QuestionarioInformativoFormProps) {
  const router = useRouter();
  const endpointApi = `${baseApi}/${encodeURIComponent(questionarioId)}`;
  const [tentativo, setTentativo] = useState(0);
  const [chiaveCaricata, setChiaveCaricata] = useState("");
  const [questionario, setQuestionario] = useState<QuestionarioDaCompilare | null>(null);
  const [problema, setProblema] = useState<Problema | null>(null);
  const [risposte, setRisposte] = useState<string[]>([]);
  const [ultimaSalvata, setUltimaSalvata] = useState("[]");
  const [errori, setErrori] = useState<ErroriRisposte>({});
  const [messaggio, setMessaggio] = useState<string | null>(null);
  const [statoBozza, setStatoBozza] = useState<{ salvata: boolean; testo: string } | null>(null);
  const [inCorso, setInCorso] = useState<"bozza" | "invio" | null>(null);
  const [offline, setOffline] = useState(false);
  const [tentativiFalliti, setTentativiFalliti] = useState(0);
  const modulo = useRef<HTMLFormElement>(null);
  const salvaBozzaRef = useRef<(manuale: boolean) => Promise<boolean>>(async () => false);

  const chiaveRichiesta = `${endpointApi}|${tentativo}`;
  const inCaricamento = chiaveCaricata !== chiaveRichiesta;
  const modificabile = questionario?.stato === "DA_COMPLETARE";

  useEffect(() => {
    const controller = new AbortController();

    async function carica() {
      try {
        const risposta = await fetch(endpointApi, { cache: "no-store", signal: controller.signal });
        if (risposta.status === 401) {
          router.replace("/login");
          return;
        }
        const dati = (await risposta.json().catch(() => ({}))) as RispostaApi;
        if (!risposta.ok || !dati.questionario) {
          setQuestionario(null);
          setProblema({
            messaggio: dati.errore ?? "Impossibile caricare il questionario.",
            accessoNegato: risposta.status === 403,
          });
        } else {
          // Si riparte dall'ultima bozza salvata: nessun campo va perso (RNF_AFF_2).
          setQuestionario(dati.questionario);
          setRisposte(dati.questionario.risposte);
          setUltimaSalvata(JSON.stringify(dati.questionario.risposte));
          setErrori({});
          setProblema(null);
        }
        setChiaveCaricata(chiaveRichiesta);
      } catch (errore: unknown) {
        if (errore instanceof DOMException && errore.name === "AbortError") return;
        setQuestionario(null);
        setProblema({ messaggio: "Servizio non raggiungibile, controlla la connessione e riprova.", accessoNegato: false });
        setChiaveCaricata(chiaveRichiesta);
      }
    }

    void carica();
    return () => controller.abort();
  }, [chiaveRichiesta, endpointApi, router]);

  // Dopo un invio non riuscito il focus va al primo campo da correggere, o al messaggio.
  useEffect(() => {
    if (tentativiFalliti === 0) return;
    modulo.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-errore]')?.focus();
  }, [tentativiFalliti]);

  function mostraErrori(nuoviErrori: ErroriRisposte, testo: string) {
    setErrori(nuoviErrori);
    setMessaggio(testo);
    setTentativiFalliti((n) => n + 1);
  }

  function modificaRisposta(indice: number, valore: string) {
    setRisposte((precedenti) => precedenti.map((risposta, i) => (i === indice ? valore : risposta)));
    // L'errore di una domanda sparisce appena la si modifica.
    setErrori((precedenti) => {
      const chiave = `risposte.${indice}`;
      if (!precedenti[chiave]) return precedenti;
      const resto = { ...precedenti };
      delete resto[chiave];
      return resto;
    });
  }

  // Salva la bozza. In automatico salta se nulla è cambiato dall'ultimo salvataggio; se la
  // richiesta fallisce (E1.1) le risposte restano nel form e il salvataggio riprova da solo.
  // Restituisce true se la bozza risulta salvata.
  async function salvaBozza(manuale: boolean): Promise<boolean> {
    if (!questionario || !modificabile || inCorso) return false;
    const istantanea = JSON.stringify(risposte);
    if (!manuale && istantanea === ultimaSalvata) return true;

    setInCorso("bozza");
    try {
      const risposta = await fetch(`${endpointApi}/draft`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ risposte }),
      });
      if (risposta.status === 401) {
        router.replace("/login");
        return false;
      }
      if (risposta.status === 409) {
        setMessaggio(MESSAGGIO_GIA_COMPLETATO);
        setTentativo((n) => n + 1);
        return false;
      }
      if (!risposta.ok) {
        const dati = (await risposta.json().catch(() => ({}))) as RispostaApi;
        setErrori(dati.campi ?? {});
        setStatoBozza({ salvata: false, testo: dati.errore ?? "Bozza non salvata, riprova." });
        return false;
      }
      setUltimaSalvata(istantanea);
      setMessaggio(null);
      setStatoBozza({ salvata: true, testo: `Bozza salvata alle ${FORMATO_ORA.format(new Date())}.` });
      return true;
    } catch {
      setStatoBozza({ salvata: false, testo: "Bozza non salvata: la connessione non è disponibile." });
      return false;
    } finally {
      setInCorso(null);
    }
  }

  // Aggiornato a ogni render, così il timer e l'evento "online" usano sempre le ultime risposte.
  useEffect(() => {
    salvaBozzaRef.current = salvaBozza;
  });

  useEffect(() => {
    if (!modificabile) return;
    const timer = window.setInterval(() => void salvaBozzaRef.current(false), INTERVALLO_BOZZA_AUTOMATICA_MS);
    return () => window.clearInterval(timer);
  }, [modificabile]);

  // Avviso di disconnessione e ripresa al ripristino (E1.1-E1.2).
  useEffect(() => {
    const allaDisconnessione = () => setOffline(true);
    const alRipristino = () => {
      setOffline(false);
      void salvaBozzaRef.current(false);
    };
    window.addEventListener("offline", allaDisconnessione);
    window.addEventListener("online", alRipristino);
    return () => {
      window.removeEventListener("offline", allaDisconnessione);
      window.removeEventListener("online", alRipristino);
    };
  }, []);

  async function invia(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!questionario || !modificabile || inCorso) return;

    const esito = validaRisposte(questionario.domande, { risposte });
    if (!esito.valido) {
      mostraErrori(esito.errori, messaggioErrori(esito.errori));
      return;
    }

    setErrori({});
    setMessaggio(null);
    setInCorso("invio");
    try {
      const risposta = await fetch(`${endpointApi}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ risposte }),
      });
      if (risposta.status === 401) {
        router.replace("/login");
        return;
      }
      if (risposta.ok) {
        setQuestionario({
          ...questionario,
          stato: "COMPLETATO",
          risposte: esito.risposte,
          dataCompletamento: new Date().toISOString(),
        });
        setStatoBozza(null);
        return;
      }
      if (risposta.status === 409) {
        // Già completato, magari da un'altra scheda: si ricarica il questionario in sola lettura.
        setMessaggio(MESSAGGIO_GIA_COMPLETATO);
        setTentativo((n) => n + 1);
        return;
      }
      const dati = (await risposta.json().catch(() => ({}))) as RispostaApi;
      mostraErrori(dati.campi ?? {}, dati.errore ?? "Invio non riuscito, riprova.");
    } catch {
      mostraErrori({}, "Servizio non raggiungibile: le risposte restano qui, controlla la connessione e riprova.");
    } finally {
      setInCorso(null);
    }
  }

  if (inCaricamento) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  }

  if (!questionario) {
    return (
      <Avviso
        tipo="errore"
        azione={
          problema?.accessoNegato ? (
            <Link href={percorsoElenco} className={buttonVariants({ variant: "outline", className: "h-11 px-4 text-base" })}>
              {etichettaElenco}
            </Link>
          ) : (
            <Button variant="outline" className="h-11 px-4 text-base" onClick={() => setTentativo((n) => n + 1)}>
              Riprova
            </Button>
          )
        }
      >
        {problema?.messaggio ?? "Questionario non disponibile."}
      </Avviso>
    );
  }

  return (
    <form ref={modulo} onSubmit={invia} noValidate className="flex min-w-0 flex-col gap-5">
      {mostraIntestazioneTipo && (
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold">
            {ETICHETTE_TIPO_QUESTIONARIO[questionario.tipo]}
          </h1>
          <p className="text-lg text-muted-foreground">
            {questionario.tipo === "QUESTIONARIO_ALIMENTARE"
              ? "Rispondi alle domande del nutrizionista. Puoi salvare una bozza e riprendere più tardi: dopo l'invio le risposte non sono più modificabili."
              : "Rispondi alle domande del medico. Puoi salvare una bozza e riprendere più tardi: dopo l'invio le risposte non sono più modificabili."}
          </p>
        </div>
      )}
      {!modificabile && (
        <Avviso tipo="successo">
          Questionario completato
          {questionario.dataCompletamento ? ` il ${FORMATO_DATA.format(new Date(questionario.dataCompletamento))}` : ""}. Le risposte
          non sono più modificabili.
        </Avviso>
      )}
      {offline && modificabile && (
        <Avviso tipo="errore">
          Sei offline. Le risposte restano in questa pagina ma non sono salvate: appena torna la connessione le salviamo come bozza.
        </Avviso>
      )}

      {questionario.domande.map((domanda, indice) => {
        const chiave = `risposte.${indice}`;
        const errore = errori[chiave];
        const idErrore = `risposta-${indice}-errore`;
        const valore = risposte[indice] ?? "";
        return (
          <fieldset key={chiave} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-xs">
            <legend className="text-lg font-semibold">
              {indice + 1}. {domanda.testo}
              {domanda.obbligatoria && <span className="ml-1.5 text-base font-medium text-red-700">(obbligatoria)</span>}
            </legend>

            {domanda.opzioni ? (
              <div role="radiogroup" aria-label={`Risposta alla domanda ${indice + 1}`} aria-describedby={errore ? idErrore : undefined} className="flex flex-col">
                {domanda.opzioni.map((opzione, posizione) => (
                  <label key={opzione} className="flex min-h-11 items-center gap-3 text-lg">
                    <input
                      type="radio"
                      className="size-5"
                      name={`domanda-${indice}`}
                      value={opzione}
                      checked={valore === opzione}
                      disabled={!modificabile}
                      // Il primo radio riceve il focus se la domanda è da correggere.
                      aria-invalid={errore && posizione === 0 ? true : undefined}
                      onChange={() => modificaRisposta(indice, opzione)}
                    />
                    {opzione}
                  </label>
                ))}
              </div>
            ) : (
              <textarea
                value={valore}
                rows={3}
                maxLength={MAX_LUNGHEZZA_RISPOSTA}
                readOnly={!modificabile}
                aria-label={`Risposta alla domanda ${indice + 1}`}
                aria-invalid={errore ? true : undefined}
                aria-describedby={errore ? idErrore : undefined}
                onChange={(evento) => modificaRisposta(indice, evento.target.value)}
                className={CLASSE_CAMPO}
              />
            )}
            {errore && (
              <span id={idErrore} className="text-base font-medium text-red-700">
                {errore}
              </span>
            )}
          </fieldset>
        );
      })}

      {errori.risposte && <p className="text-base font-medium text-red-700">{errori.risposte}</p>}

      {modificabile ? (
        <div className="flex flex-col gap-3 border-t pt-6">
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p role="status" className={`text-base ${statoBozza?.salvata === false ? "text-destructive" : "text-muted-foreground"}`}>
              {statoBozza?.testo}
            </p>
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              {confermaUscita && (
                <ConfermaUscitaQuestionario
                  disabilitato={inCorso !== null}
                  salvaBozza={() => salvaBozza(true)}
                  onUscita={() => router.push(percorsoElenco)}
                />
              )}
              <Button type="button" variant="outline" className="h-11 px-4 text-base" disabled={inCorso !== null} onClick={() => void salvaBozza(true)}>
                {inCorso === "bozza" ? "Salvataggio in corso…" : "Salva in Bozza"}
              </Button>
              <Button type="submit" className="h-11 px-4 text-base" disabled={inCorso !== null}>
                {inCorso === "invio" ? "Invio in corso…" : "Conferma e Invia"}
              </Button>
            </div>
          </div>
          <p role="alert" data-errore={messaggio ? true : undefined} tabIndex={-1} className="text-base text-destructive outline-none empty:hidden">
            {messaggio}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3 border-t pt-6 sm:flex-row sm:justify-end">
          {messaggio && <p role="status" className="text-base text-muted-foreground sm:mr-auto">{messaggio}</p>}
          <Link href={percorsoElenco} className={buttonVariants({ className: "h-11 px-4 text-base" })}>
            {etichettaElenco}
          </Link>
        </div>
      )}
    </form>
  );
}
