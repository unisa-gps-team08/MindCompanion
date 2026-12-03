"use client";

import { Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  cambiaTipoRisposta,
  creaOpzioneVuota,
  puoAggiungereOpzione,
  type BozzaDomanda,
} from "@/lib/bozzaQuestionario";
import type {
  ErroriQuestionario,
  TipoRisposta,
} from "@/lib/validazioneQuestionario";

type DomandaQuestionarioFieldsetProps = {
  domanda: BozzaDomanda;
  indice: number;
  errori: ErroriQuestionario;
  rimovibile: boolean;
  onModifica: (domanda: BozzaDomanda) => void;
  onRimuovi: () => void;
};

const CLASSE_CAMPO =
  "rounded-lg border border-input bg-background px-3.5 text-lg shadow-xs outline-none focus-visible:border-foreground/60 focus-visible:ring-3 focus-visible:ring-ring/40 aria-invalid:border-red-700";

function MessaggioErrore({ id, testo }: { id: string; testo?: string }) {
  return testo ? (
    <span id={id} className="text-sm font-medium text-red-700">
      {testo}
    </span>
  ) : null;
}

// Una domanda di CreaQuestionarioInformativoForm (RF_MD_7) e del questionario alimentare
// (RF_NT_3): testo, obbligatoria sì/no, risposta libera o a scelta multipla con le opzioni.
export function DomandaQuestionarioFieldset({
  domanda,
  indice,
  errori,
  rimovibile,
  onModifica,
  onRimuovi,
}: DomandaQuestionarioFieldsetProps) {
  const prefisso = `domande.${indice}`;
  const numero = indice + 1;
  const erroreTesto = errori[`${prefisso}.testo`];
  const erroreOpzioni = errori[`${prefisso}.opzioni`];

  function modificaOpzione(posizione: number, testo: string) {
    onModifica({
      ...domanda,
      opzioni: domanda.opzioni.map((opzione, i) =>
        i === posizione ? { ...opzione, testo } : opzione,
      ),
    });
  }

  return (
    <fieldset className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        <legend className="text-lg font-semibold">Domanda {numero}</legend>
        {rimovibile && (
          <Button
            type="button"
            variant="outline"
            className="h-11 px-3 text-base"
            onClick={onRimuovi}
          >
            <Trash2 aria-hidden="true" />
            Rimuovi domanda
          </Button>
        )}
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-base font-medium">Testo della domanda</span>
        <textarea
          value={domanda.testo}
          rows={2}
          aria-invalid={erroreTesto ? true : undefined}
          aria-describedby={
            erroreTesto ? `${prefisso}-testo-errore` : undefined
          }
          onChange={(evento) =>
            onModifica({ ...domanda, testo: evento.target.value })
          }
          className={`${CLASSE_CAMPO} py-2`}
        />
        <MessaggioErrore id={`${prefisso}-testo-errore`} testo={erroreTesto} />
      </label>

      <label className="flex min-h-11 items-center gap-3 text-base">
        <input
          type="checkbox"
          className="size-5"
          checked={domanda.obbligatoria}
          onChange={(evento) =>
            onModifica({ ...domanda, obbligatoria: evento.target.checked })
          }
        />
        Risposta obbligatoria
      </label>

      <div
        role="radiogroup"
        aria-label={`Tipo di risposta della domanda ${numero}`}
        className="flex flex-wrap gap-x-6 gap-y-2"
      >
        {(
          [
            "LIBERA",
            "SCELTA_MULTIPLA",
          ] as const satisfies readonly TipoRisposta[]
        ).map((tipo) => (
          <label
            key={tipo}
            className="flex min-h-11 items-center gap-2.5 text-base"
          >
            <input
              type="radio"
              className="size-5"
              name={`${prefisso}-tipo`}
              checked={domanda.tipoRisposta === tipo}
              onChange={() => onModifica(cambiaTipoRisposta(domanda, tipo))}
            />
            {tipo === "LIBERA" ? "Risposta libera" : "Scelta multipla"}
          </label>
        ))}
      </div>

      {domanda.tipoRisposta === "SCELTA_MULTIPLA" && (
        <div className="flex flex-col gap-3">
          <span className="text-base font-medium">Opzioni di risposta</span>
          {domanda.opzioni.map((opzione, posizione) => {
            const errore = errori[`${prefisso}.opzioni.${posizione}`];
            const idErrore = `${prefisso}-opzione-${posizione}-errore`;
            return (
              <div key={opzione.chiave} className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <input
                    value={opzione.testo}
                    aria-label={`Opzione ${posizione + 1} della domanda ${numero}`}
                    aria-invalid={errore ? true : undefined}
                    aria-describedby={errore ? idErrore : undefined}
                    onChange={(evento) =>
                      modificaOpzione(posizione, evento.target.value)
                    }
                    className={`${CLASSE_CAMPO} h-12 min-w-0 flex-1`}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    className="size-11"
                    aria-label={`Rimuovi l'opzione ${posizione + 1}`}
                    onClick={() =>
                      onModifica({
                        ...domanda,
                        opzioni: domanda.opzioni.filter(
                          (_, i) => i !== posizione,
                        ),
                      })
                    }
                  >
                    <X aria-hidden="true" />
                  </Button>
                </div>
                <MessaggioErrore id={idErrore} testo={errore} />
              </div>
            );
          })}
          <MessaggioErrore
            id={`${prefisso}-opzioni-errore`}
            testo={erroreOpzioni}
          />
          {puoAggiungereOpzione(domanda) && (
            <Button
              type="button"
              variant="outline"
              className="h-11 self-start px-3 text-base"
              data-errore={erroreOpzioni ? true : undefined}
              onClick={() =>
                onModifica({
                  ...domanda,
                  opzioni: [...domanda.opzioni, creaOpzioneVuota()],
                })
              }
            >
              <Plus aria-hidden="true" />
              Aggiungi opzione
            </Button>
          )}
        </div>
      )}
    </fieldset>
  );
}
