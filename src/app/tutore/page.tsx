import { ElencoPazientiPage } from "@/components/ElencoPazientiPage";

// Pagina iniziale dell'area tutore: VisualizzaElencoPazientiAssociati (RF_TT_9).
export default function AreaTutorePage() {
  return (
    <ElencoPazientiPage
      endpointApi="/api/guardian/patients"
      percorsoBaseScheda="/tutore/pazienti"
    />
  );
}
