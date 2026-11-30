// Catalogo dei messaggi empatici (RNF_USA_1): 20 frasi, al massimo 8 parole ciascuna.
// Frasi neutre rispetto al genere, perché il paziente può essere uomo o donna.

/** Ogni aiuto inizia con una di queste frasi (validatore V4). */
export const APERTURE_AIUTO: readonly string[] = [
  "Nessun problema!",
  "Ci sei quasi!",
  "Proviamo insieme.",
  "Va tutto bene.",
  "Con calma, c'è tempo.",
  "Guardiamo meglio.",
  "Un piccolo indizio.",
  "Stai andando bene.",
  "Ancora un passo.",
  "Riproviamo con calma.",
];

export const FEEDBACK_CORRETTO: readonly string[] = [
  "Ottimo lavoro!",
  "Molto bene!",
  "Esatto!",
  "Risposta giusta, complimenti!",
  "Perfetto, continuiamo così.",
  "Benissimo!",
];

export const FEEDBACK_AIUTI_ESAURITI: readonly string[] = [
  "Va bene così, passiamo alla prossima.",
  "Nessun problema, andiamo avanti.",
  "Questa era difficile, proseguiamo insieme.",
  "Ci riproveremo un'altra volta.",
];
