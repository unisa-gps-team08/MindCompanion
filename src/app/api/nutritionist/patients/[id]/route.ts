import { creaSchedaPazienteGET } from "@/app/api/_condiviso/pazientiAssociati";

/**
 * Scheda paziente del nutrizionista (RF_NT_6): restituisce i dati anagrafici di base e
 * i tutori solo se il paziente è associato al nutrizionista autenticato, altrimenti 403.
 */
export const GET = creaSchedaPazienteGET({
  ruolo: "NUTRIZIONISTA",
  campo: "nutrizionista",
});
