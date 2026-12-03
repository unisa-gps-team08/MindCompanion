import { CreaQuestionarioAlimentareForm } from "@/components/CreaQuestionarioAlimentareForm";
import { PaginaNuovoQuestionario } from "@/components/PaginaNuovoQuestionario";

// Pagina di CreaQuestionarioAlimentare (RF_NT_3). Il proxy riserva l'area al nutrizionista; l'API
// verifica che il paziente sia associato a lui prima di salvare.
export default function CreaQuestionarioAlimentarePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <PaginaNuovoQuestionario
      params={params}
      titolo="Crea questionario alimentare"
      descrizione="Scrivi le domande sulle abitudini alimentari del paziente. Dopo il salvataggio potrai inviarlo."
      percorsoBaseScheda="/nutrizionista/pazienti"
      form={(pazienteId) => (
        <CreaQuestionarioAlimentareForm pazienteId={pazienteId} />
      )}
    />
  );
}
