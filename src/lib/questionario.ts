// Tipi e costanti del questionario condivisi da Model, Controller e View (che non può importare
// da @/db). Il questionario informativo (RF_MD_7) e quello alimentare (RF_NT_3) differiscono
// solo per il campo tipo (SDD 4.2).

export const TIPI_QUESTIONARIO = [
  "QUESTIONARIO_INFORMATIVO",
  "QUESTIONARIO_ALIMENTARE",
] as const;
export type TipoQuestionario = (typeof TIPI_QUESTIONARIO)[number];

export const ETICHETTE_TIPO_QUESTIONARIO: Record<TipoQuestionario, string> = {
  QUESTIONARIO_INFORMATIVO: "Questionario medico",
  QUESTIONARIO_ALIMENTARE: "Questionario alimentare",
};

/** Stati dello statechart "Ciclo di vita del questionario informativo" (RAD 3.4.6.1.2). */
export const STATI_QUESTIONARIO = [
  "CREATO",
  "DA_COMPLETARE",
  "COMPLETATO",
] as const;
export type StatoQuestionario = (typeof STATI_QUESTIONARIO)[number];

export const ETICHETTE_STATO_QUESTIONARIO: Record<StatoQuestionario, string> = {
  CREATO: "Creato",
  DA_COMPLETARE: "Da completare",
  COMPLETATO: "Completato",
};

/** Domanda come la salva il Model: le opzioni ci sono solo per le domande a scelta multipla. */
export type DomandaQuestionario = {
  testo: string;
  obbligatoria: boolean;
  opzioni?: string[];
};

/** Voce dell'elenco dei questionari di un paziente: niente risposte, sono dati sanitari. */
export type RiepilogoQuestionario = {
  id: string;
  tipo: TipoQuestionario;
  stato: StatoQuestionario;
  numeroDomande: number;
  dataCreazione: string;
  dataInvio: string | null;
  dataCompletamento: string | null;
};

/** Chi può ricevere il questionario: i tutori associati o, se non ce ne sono, il paziente. */
export type DestinatarioQuestionario = {
  id: string;
  nome: string;
  cognome: string;
  ruolo: "TUTORE" | "PAZIENTE";
};

/** Risposte definitive di un questionario completato (RF_MD_8, RF_NT_2), mai la bozza. */
export type RisposteQuestionario = {
  id: string;
  domande: DomandaQuestionario[];
  /** Una per domanda, nello stesso ordine; "" se la domanda facoltativa non ha risposta. */
  risposte: string[];
  dataInvio: string | null;
  dataCompletamento: string | null;
  destinatari: DestinatarioQuestionario[];
};
