import { creaAndamentoPazienteGET } from "@/app/api/_condiviso/andamento";

/**
 * Andamento del paziente associato al tutore (RF_TT_2, SC_TT_2): associazione verificata,
 * poi getSessioniSvolte e calcolaAndamento; un tutore non associato riceve 403.
 */
export const GET = creaAndamentoPazienteGET({
  ruolo: "TUTORE",
  campo: "tutori",
});
