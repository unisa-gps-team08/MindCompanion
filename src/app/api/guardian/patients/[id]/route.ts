import { creaSchedaPazienteGET } from "@/app/api/_condiviso/pazientiAssociati";

/** Scheda paziente (RF_TT_9): solo se il paziente è associato all'utente autenticato, altrimenti 403. */
export const GET = creaSchedaPazienteGET({ ruolo: "TUTORE", campo: "tutori" });
