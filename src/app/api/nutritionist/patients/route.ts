import { creaElencoPazientiGET } from "@/app/api/_condiviso/pazientiAssociati";

/**
 * VisualizzaElencoPazientiAssociati (RF_NT_6): restituisce i pazienti associati al
 * nutrizionista autenticato con i relativi tutori, filtrabili tramite `search`.
 */
export const GET = creaElencoPazientiGET({
  ruolo: "NUTRIZIONISTA",
  campo: "nutrizionista",
});
