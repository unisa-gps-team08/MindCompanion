import { creaElencoPazientiGET } from "@/app/api/_condiviso/pazientiAssociati";

/** VisualizzaElencoPazientiAssociati (RF_TT_9): pazienti associati all'utente autenticato. */
export const GET = creaElencoPazientiGET({ ruolo: "TUTORE", campo: "tutori" });
