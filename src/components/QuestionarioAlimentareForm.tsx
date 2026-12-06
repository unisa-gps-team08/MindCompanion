"use client";

import { QuestionarioInformativoForm } from "@/components/QuestionarioInformativoForm";

type QuestionarioAlimentareFormProps = { questionarioId: string };

// QuestionarioAlimentareForm (RAD, RF_PZ_4): stesso modulo di compilazione del tutore, sulle API
// del paziente, con conferma di uscita che salva la bozza e riporta alla home.
export function QuestionarioAlimentareForm({ questionarioId }: QuestionarioAlimentareFormProps) {
  return (
    <QuestionarioInformativoForm
      questionarioId={questionarioId}
      percorsoElenco="/paziente"
      baseApi="/api/patient/questionnaires"
      etichettaElenco="Torna alla home"
      confermaUscita
    />
  );
}
