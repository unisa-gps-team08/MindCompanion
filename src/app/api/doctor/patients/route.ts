import { creaElencoPazientiGET } from "@/app/api/_condiviso/pazientiAssociati";

/** VisualizzaElencoPazientiAssociati (RF_MD_3): pazienti associati all'utente autenticato. */
export const GET = creaElencoPazientiGET({ ruolo: "MEDICO", campo: "medico" });
