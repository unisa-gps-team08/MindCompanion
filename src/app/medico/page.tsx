import { ElencoPazientiPage } from "@/components/ElencoPazientiPage";

// Pagina iniziale dell'area medico: VisualizzaElencoPazientiAssociati (RF_MD_3).
export default function AreaMedicoPage() {
  return (
    <ElencoPazientiPage
      endpointApi="/api/doctor/patients"
      percorsoBaseScheda="/medico/pazienti"
    />
  );
}
