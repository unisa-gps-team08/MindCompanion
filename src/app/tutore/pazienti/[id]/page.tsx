import { SchedaPazienteAssociatoPage } from "@/components/SchedaPazienteAssociatoPage";

// Scheda anagrafica del paziente associato al tutore (RF_TT_9). Le azioni (piano alimentare,
// andamento, questionari) le aggiungono i rispettivi requisiti.
export default function SchedaPazienteTutorePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <SchedaPazienteAssociatoPage
      params={params}
      endpointApiBase="/api/guardian/patients"
      percorsoElenco="/tutore"
      percorsoBaseScheda="/tutore/pazienti"
      azioni={[]}
    />
  );
}
