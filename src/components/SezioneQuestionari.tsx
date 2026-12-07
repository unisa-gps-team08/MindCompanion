import type { ReactNode } from "react";
import type { RiepilogoQuestionario } from "@/lib/questionario";

type SezioneQuestionariProps = {
  titolo: string;
  descrizione: string;
  questionari: readonly RiepilogoQuestionario[];
  /** Etichetta opzionale mostrata accanto al numero di domande (es. tipo di questionario). */
  badge?: (questionario: RiepilogoQuestionario) => ReactNode;
  /** Solo nella sezione "Da inviare": disegna il pulsante di invio del questionario. */
  pulsanteInvio?: (questionario: RiepilogoQuestionario) => ReactNode;
};

const FORMATO_DATA = new Intl.DateTimeFormat("it-IT", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});
const formattaData = (iso: string) => FORMATO_DATA.format(new Date(iso));

function descrizioneDate(questionario: RiepilogoQuestionario) {
  const parti = [`Creato il ${formattaData(questionario.dataCreazione)}`];
  if (questionario.dataInvio)
    parti.push(`inviato il ${formattaData(questionario.dataInvio)}`);
  if (questionario.dataCompletamento)
    parti.push(`completato il ${formattaData(questionario.dataCompletamento)}`);
  return parti.join(", ");
}

// Gruppo di questionari nello stesso stato dello statechart (Creato, Da completare, Completato),
// così il medico vede subito quali deve ancora inviare.
export function SezioneQuestionari({
  titolo,
  descrizione,
  questionari,
  badge,
  pulsanteInvio,
}: SezioneQuestionariProps) {
  if (questionari.length === 0) return null;
  const idTitolo = `sezione-${titolo.toLowerCase().replaceAll(" ", "-")}`;

  return (
    <section aria-labelledby={idTitolo} className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <h2
          id={idTitolo}
          className="flex items-center gap-2.5 text-lg font-semibold"
        >
          {titolo}
          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-sm font-medium text-secondary-foreground">
            {questionari.length}
          </span>
        </h2>
        <p className="text-sm text-muted-foreground">{descrizione}</p>
      </div>
      <ul className="flex flex-col gap-3">
        {questionari.map((questionario) => (
          <li
            key={questionario.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-xs"
          >
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                {badge?.(questionario)}
                <span className="text-base font-semibold">
                  {questionario.numeroDomande}{" "}
                  {questionario.numeroDomande === 1 ? "domanda" : "domande"}
                </span>
              </div>
              <span className="text-sm text-muted-foreground">
                {descrizioneDate(questionario)}
              </span>
            </div>
            {pulsanteInvio?.(questionario)}
          </li>
        ))}
      </ul>
    </section>
  );
}
