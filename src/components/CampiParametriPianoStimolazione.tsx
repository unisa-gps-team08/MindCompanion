import Link from "next/link";
import { useId } from "react";
import { Avviso } from "@/components/Avviso";
import { buttonVariants } from "@/components/ui/button";
import {
  ESERCIZI_MAX,
  ESERCIZI_MIN,
  LIVELLI_DIFFICOLTA,
  NOMI_LIVELLO_PIANO,
  formattaDataPiano,
  formattaLivelloPiano,
  type PianoStimolazioneDettaglio,
} from "@/lib/pianoStimolazione";
import { cn } from "@/lib/utils";

type SelettoreLivelloProps = {
  valore: string;
  errore?: string;
  disabilitato: boolean;
  onSeleziona: (livello: number) => void;
  etichetta?: string;
};

/** Gruppo radiogroup accessibile per il livello di difficoltà (1–5), riusabile da RF_MD_4. */
export function SelettoreLivelloDifficolta({
  valore,
  errore,
  disabilitato,
  onSeleziona,
  etichetta = "1. Livello di difficoltà iniziale",
}: SelettoreLivelloProps) {
  const idErrore = useId();

  return (
    <fieldset
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-xs",
        errore ? "border-destructive" : "border-border",
      )}
    >
      <legend className="text-base font-semibold text-foreground">
        {etichetta}{" "}
        <span aria-hidden="true" className="text-destructive">
          *
        </span>
      </legend>

      <div
        role="radiogroup"
        aria-label={etichetta}
        aria-invalid={errore ? true : undefined}
        aria-describedby={errore ? idErrore : undefined}
        className="flex flex-wrap gap-2.5"
      >
        {LIVELLI_DIFFICOLTA.map((livello) => {
          const selezionato = valore === String(livello);
          return (
            <button
              key={livello}
              type="button"
              role="radio"
              aria-checked={selezionato}
              data-errore-campo={errore && livello === 1 ? "true" : undefined}
              disabled={disabilitato}
              onClick={() => onSeleziona(livello)}
              className={cn(
                "flex min-h-12 min-w-24 flex-col items-center justify-center rounded-lg border px-3 py-2 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
                selezionato
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-input bg-background text-foreground hover:bg-secondary",
              )}
            >
              <span className="text-base font-bold">{livello}</span>
              <span
                className={cn(
                  "text-xs",
                  selezionato
                    ? "text-primary-foreground/90"
                    : "text-muted-foreground",
                )}
              >
                {NOMI_LIVELLO_PIANO[livello]}
              </span>
            </button>
          );
        })}
      </div>

      <p className="text-sm text-muted-foreground">
        Valore intero compreso tra 1 (Iniziale) e 5 (Esperto).
      </p>

      {errore && (
        <p
          id={idErrore}
          role="alert"
          className="text-sm font-medium text-destructive"
        >
          {errore}
        </p>
      )}
    </fieldset>
  );
}

type CampoNumeroEserciziProps = {
  valore: string;
  errore?: string;
  disabilitato: boolean;
  onCambia: (valore: string) => void;
};

/** Campo numerico per gli esercizi per sessione (5–20), riusabile da RF_MD_4. */
export function CampoNumeroEsercizi({
  valore,
  errore,
  disabilitato,
  onCambia,
}: CampoNumeroEserciziProps) {
  const idInput = useId();
  const idErrore = useId();

  return (
    <div
      className={cn(
        "flex flex-col gap-2.5 rounded-xl border bg-card p-5 shadow-xs",
        errore ? "border-destructive" : "border-border",
      )}
    >
      <label
        htmlFor={idInput}
        className="text-base font-semibold text-foreground"
      >
        2. Numero di esercizi per sessione{" "}
        <span aria-hidden="true" className="text-destructive">
          *
        </span>
      </label>

      <input
        id={idInput}
        name="numeroEsercizi"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={`${ESERCIZI_MIN}–${ESERCIZI_MAX}`}
        value={valore}
        disabled={disabilitato}
        aria-invalid={errore ? true : undefined}
        aria-describedby={errore ? idErrore : undefined}
        onChange={(evento) => onCambia(evento.target.value)}
        className={cn(
          "h-11 w-full max-w-xs rounded-lg border bg-background px-3.5 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
          errore ? "border-destructive" : "border-input",
        )}
      />

      <p className="text-sm text-muted-foreground">
        Valore intero compreso tra {ESERCIZI_MIN} e {ESERCIZI_MAX} esercizi per
        singola sessione giornaliera.
      </p>

      {errore && (
        <p
          id={idErrore}
          role="alert"
          className="text-sm font-medium text-destructive"
        >
          {errore}
        </p>
      )}
    </div>
  );
}

/** Schermata di conferma dopo la creazione del piano (UI_MD_2, UC_MD_2 passo 9). */
export function ConfermaPianoCreato({
  piano,
  percorsoScheda,
}: {
  piano: PianoStimolazioneDettaglio;
  percorsoScheda: string;
}) {
  return (
    <div className="flex flex-col gap-6">
      <Avviso tipo="successo">
        Piano di stimolazione creato con successo nello stato
        &ldquo;Attivo&rdquo;. Al successivo accesso il paziente troverà la
        sessione prescritta nella propria area.
      </Avviso>

      <dl className="grid gap-4 rounded-xl border border-border bg-card p-5 shadow-xs sm:grid-cols-3">
        <div>
          <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Livello di difficoltà
          </dt>
          <dd className="mt-1 text-base font-semibold text-foreground">
            {formattaLivelloPiano(piano.livelloDifficolta)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Esercizi per sessione
          </dt>
          <dd className="mt-1 text-base font-semibold text-foreground">
            {piano.numeroEsercizi}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Data creazione
          </dt>
          <dd className="mt-1 text-base font-semibold text-foreground">
            {formattaDataPiano(piano.dataCreazione)}
          </dd>
        </div>
      </dl>

      <div className="flex justify-end">
        <Link
          href={percorsoScheda}
          className={buttonVariants({ className: "h-11 px-5 text-base" })}
        >
          Torna alla scheda paziente
        </Link>
      </div>
    </div>
  );
}
