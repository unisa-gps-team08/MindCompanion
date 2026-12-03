"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Plus } from "lucide-react";
import { DomandaQuestionarioFieldset } from "@/components/DomandaQuestionarioFieldset";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  bozzaInRichiesta,
  creaDomandaVuota,
  type BozzaDomanda,
} from "@/lib/bozzaQuestionario";
import {
  MAX_DOMANDE,
  validaQuestionario,
  type ErroriQuestionario,
} from "@/lib/validazioneQuestionario";

/** Parametro che l'elenco dei questionari legge per confermare la creazione. */
export const PARAMETRO_QUESTIONARIO_CREATO = "esito=creato";

type CreaQuestionarioFormProps = {
  /** Endpoint POST di creazione, es. /api/doctor/patients/{id}/questionnaires. */
  endpointApi: string;
  /** Elenco dei questionari del paziente, dove si torna dopo il salvataggio. */
  percorsoElenco: string;
};

// Invio in un campo di testo salverebbe il questionario a metà: si salva solo con il pulsante.
function bloccaInvioDaCampo(evento: KeyboardEvent<HTMLFormElement>) {
  if (evento.key === "Enter" && evento.target instanceof HTMLInputElement)
    evento.preventDefault();
}

function messaggioErrori(errori: ErroriQuestionario) {
  const numero = Object.keys(errori).length;
  return `Il questionario non è stato salvato: ${numero} ${numero === 1 ? "punto" : "punti"} da correggere.`;
}

// Form comune di creazione del questionario: lo usano CreaQuestionarioInformativoForm (RF_MD_7)
// e il questionario alimentare (RF_NT_3). Salva in stato "Creato": l'invio è un passo separato.
export function CreaQuestionarioForm({
  endpointApi,
  percorsoElenco,
}: CreaQuestionarioFormProps) {
  const router = useRouter();
  const [domande, setDomande] = useState<BozzaDomanda[]>(() => [
    creaDomandaVuota(),
  ]);
  const [errori, setErrori] = useState<ErroriQuestionario>({});
  const [messaggio, setMessaggio] = useState<string | null>(null);
  const [inCorso, setInCorso] = useState(false);
  const [tentativiFalliti, setTentativiFalliti] = useState(0);
  const modulo = useRef<HTMLFormElement>(null);

  // Dopo un invio non riuscito il focus va al primo campo da correggere, o al messaggio.
  useEffect(() => {
    if (tentativiFalliti === 0) return;
    modulo.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"], [data-errore]')
      ?.focus();
  }, [tentativiFalliti]);

  function mostraErrori(nuoviErrori: ErroriQuestionario, testo: string) {
    setErrori(nuoviErrori);
    setMessaggio(testo);
    setTentativiFalliti((n) => n + 1);
  }

  // Le chiavi degli errori contengono la posizione della domanda: dopo una modifica alla lista
  // non corrisponderebbero più, quindi si azzerano.
  function aggiornaDomande(
    cambia: (precedenti: BozzaDomanda[]) => BozzaDomanda[],
  ) {
    setDomande(cambia);
    setErrori({});
  }

  async function salva(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const richiesta = bozzaInRichiesta(domande);
    const esito = validaQuestionario(richiesta);
    if (!esito.valido) {
      mostraErrori(esito.errori, messaggioErrori(esito.errori));
      return;
    }

    setErrori({});
    setMessaggio(null);
    setInCorso(true);
    try {
      const risposta = await fetch(endpointApi, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(richiesta),
      });
      if (risposta.status === 401) {
        router.replace("/login");
        return;
      }
      if (risposta.ok) {
        router.push(`${percorsoElenco}?${PARAMETRO_QUESTIONARIO_CREATO}`);
        return;
      }
      const dati = (await risposta.json().catch(() => ({}))) as {
        errore?: string;
        campi?: ErroriQuestionario;
      };
      mostraErrori(
        dati.campi ?? {},
        dati.errore ?? "Salvataggio non riuscito, riprova.",
      );
    } catch {
      mostraErrori(
        {},
        "Servizio non raggiungibile, controlla la connessione e riprova.",
      );
    } finally {
      setInCorso(false);
    }
  }

  return (
    <form
      ref={modulo}
      onSubmit={salva}
      onKeyDown={bloccaInvioDaCampo}
      noValidate
      className="flex min-w-0 flex-col gap-5"
    >
      {domande.map((domanda, indice) => (
        <DomandaQuestionarioFieldset
          key={domanda.chiave}
          domanda={domanda}
          indice={indice}
          errori={errori}
          rimovibile={domande.length > 1}
          onModifica={(modificata) =>
            aggiornaDomande((tutte) =>
              tutte.map((d) =>
                d.chiave === modificata.chiave ? modificata : d,
              ),
            )
          }
          onRimuovi={() =>
            aggiornaDomande((tutte) =>
              tutte.filter((d) => d.chiave !== domanda.chiave),
            )
          }
        />
      ))}

      {errori.domande && (
        <p className="text-base font-medium text-red-700">{errori.domande}</p>
      )}
      {domande.length < MAX_DOMANDE && (
        <Button
          type="button"
          variant="outline"
          className="h-11 self-start px-4 text-base"
          onClick={() =>
            aggiornaDomande((tutte) => [...tutte, creaDomandaVuota()])
          }
        >
          <Plus aria-hidden="true" />
          Aggiungi domanda
        </Button>
      )}

      <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
        <Link
          href={percorsoElenco}
          className={buttonVariants({
            variant: "outline",
            className: "h-11 px-4 text-base",
          })}
        >
          Annulla
        </Link>
        <Button
          type="submit"
          className="h-11 px-4 text-base"
          disabled={inCorso}
        >
          {inCorso ? "Salvataggio in corso…" : "Salva questionario"}
        </Button>
      </div>
      <p
        role="status"
        data-errore={messaggio ? true : undefined}
        tabIndex={-1}
        className="text-base text-destructive outline-none empty:hidden"
      >
        {messaggio}
      </p>
    </form>
  );
}
