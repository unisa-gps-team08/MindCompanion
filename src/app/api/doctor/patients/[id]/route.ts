import { creaSchedaPazienteGET } from "@/app/api/_condiviso/pazientiAssociati";

/** Scheda paziente (RF_MD_3): solo se il paziente è associato all'utente autenticato, altrimenti 403. */
export const GET = creaSchedaPazienteGET({ ruolo: "MEDICO", campo: "medico" });
