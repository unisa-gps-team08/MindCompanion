import { SchedaPazienteAssociatoPage } from "@/components/SchedaPazienteAssociatoPage";

// Scheda anagrafica del paziente associato al medico (RF_MD_3). Le azioni (andamento, piano di
// stimolazione, questionari) le aggiungono i rispettivi requisiti.
export default function SchedaPazienteMedicoPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <SchedaPazienteAssociatoPage
      params={params}
      endpointApiBase="/api/doctor/patients"
      percorsoElenco="/medico"
      percorsoBaseScheda="/medico/pazienti"
      azioni={[]}
    />
  );
}
