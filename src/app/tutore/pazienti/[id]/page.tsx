import type { AzioneSchedaPaziente } from "@/components/DettaglioAnagraficoPaziente";
import { SchedaPazienteAssociatoPage } from "@/components/SchedaPazienteAssociatoPage";

const AZIONE_PIANO_ALIMENTARE: AzioneSchedaPaziente = {
  titolo: "Piano alimentare",
  descrizione: "Consulta il piano alimentare settimanale e le raccomandazioni del paziente.",
  etichettaPulsante: "Apri piano alimentare",
  percorsoRelativo: "piano-alimentare",
  icona: "alimentazione",
};

const AZIONE_ANDAMENTO: AzioneSchedaPaziente = {
  titolo: "Andamento paziente",
  descrizione: "Consulta i punteggi, la frequenza e lo storico delle sessioni svolte.",
  etichettaPulsante: "Visualizza andamento paziente",
  percorsoRelativo: "andamento",
  icona: "andamento",
};

// Scheda anagrafica del paziente associato al tutore (RF_TT_9). Le altre azioni (andamento,
// questionari) le aggiungono i rispettivi requisiti.
export default function SchedaPazienteTutorePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <SchedaPazienteAssociatoPage
      params={params}
      endpointApiBase="/api/guardian/patients"
      percorsoElenco="/tutore"
      percorsoBaseScheda="/tutore/pazienti"
      azioni={[AZIONE_ANDAMENTO, AZIONE_PIANO_ALIMENTARE]}
    />
  );
}