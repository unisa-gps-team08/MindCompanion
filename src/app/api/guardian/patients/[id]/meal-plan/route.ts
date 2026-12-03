import { creaPianoAlimentareGET } from "@/app/api/_condiviso/pazientiAssociati";

// VisualizzaPianoAlimentareControl (RF_TT_1): il tutore associato legge il piano decifrato del
// paziente; 404 con pianoAssente se il paziente non ha ancora un piano.
export const GET = creaPianoAlimentareGET({ ruolo: "TUTORE", campo: "tutori" });
