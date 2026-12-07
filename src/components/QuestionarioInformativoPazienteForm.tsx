"use client";

import { QuestionarioInformativoForm } from "@/components/QuestionarioInformativoForm";

type QuestionarioInformativoPazienteFormProps = { questionarioId: string };

// QuestionarioInformativoForm lato paziente (RAD, RF_PZ_5): stesso modulo di compilazione, sulle
// API del paziente, con conferma di uscita che salva la bozza e riporta alla home.
export function QuestionarioInformativoPazienteForm({ questionarioId }: QuestionarioInformativoPazienteFormProps) {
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
