import { SchedaPazienteAssociatoPage } from "@/components/SchedaPazienteAssociatoPage";

// Scheda anagrafica del paziente associato al medico (RF_MD_3), con l'accesso ai questionari
// informativi (RF_MD_7, RF_MD_9). Andamento e piano di stimolazione li aggiungono i loro requisiti.
export default function SchedaPazienteMedicoPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <SchedaPazienteAssociatoPage
      params={params}
      endpointApiBase="/api/doctor/patients"
      percorsoElenco="/medico"
      percorsoBaseScheda="/medico/pazienti"
      azioni={[
        {
          titolo: "Questionario informativo",
          descrizione: "Crea il questionario informativo, invialo al tutore o al paziente e seguine lo stato.",
          etichettaPulsante: "Questionari informativi",
          percorsoRelativo: "questionari",
          icona: "questionari",
        },
      ]}
    />
  );
}
