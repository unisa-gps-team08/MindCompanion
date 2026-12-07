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

const AZIONE_QUESTIONARI: AzioneSchedaPaziente = {
  titolo: "Questionari",
  descrizione: "Compila e consulta i questionari medici e alimentari inviati per il paziente.",
  etichettaPulsante: "Apri questionari",
  percorsoRelativo: "questionari",
  icona: "questionari",
};

// Scheda anagrafica del paziente associato al tutore (RF_TT_9) con accesso ad andamento,
// piano alimentare e questionari medici e alimentari (RF_TT_1, RF_TT_2, RF_TT_5, RF_TT_8).
export default function SchedaPazienteTutorePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <SchedaPazienteAssociatoPage
      params={params}
      endpointApiBase="/api/guardian/patients"
      percorsoElenco="/tutore"
      percorsoBaseScheda="/tutore/pazienti"
      azioni={[AZIONE_QUESTIONARI, AZIONE_ANDAMENTO, AZIONE_PIANO_ALIMENTARE]}
    />
  );
}