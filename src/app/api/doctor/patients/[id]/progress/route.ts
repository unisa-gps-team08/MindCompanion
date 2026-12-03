import { creaAndamentoPazienteGET } from "@/app/api/_condiviso/andamento";

/**
 * VisualizzaAndamentoPazienteControl (RF_MD_2, UC_MD_1 passi 5–6):
 * andamento e storico delle sessioni di stimolazione del paziente associato al medico.
 */
export const GET = creaAndamentoPazienteGET({
  ruolo: "MEDICO",
  campo: "medico",
});
