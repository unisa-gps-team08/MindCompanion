import type { AzioneSchedaPaziente } from "@/components/DettaglioAnagraficoPaziente";
import { SchedaPazienteAssociatoPage } from "@/components/SchedaPazienteAssociatoPage";

const AZIONE_QUESTIONARI: AzioneSchedaPaziente = {
  titolo: "Questionari medici",
  descrizione: "Compila i questionari informativi che il medico ha inviato per il paziente.",
  etichettaPulsante: "Compila Questionario Medico",
  percorsoRelativo: "questionari",
  icona: "questionari",
};

// Scheda anagrafica del paziente associato al tutore (RF_TT_9). Le azioni (piano alimentare,
// andamento) le aggiungono i rispettivi requisiti.
export default function SchedaPazienteTutorePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <SchedaPazienteAssociatoPage
      params={params}
      endpointApiBase="/api/guardian/patients"
      percorsoElenco="/tutore"
      percorsoBaseScheda="/tutore/pazienti"
      azioni={[AZIONE_QUESTIONARI]}
    />
  );
}
