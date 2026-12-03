import { CreaQuestionarioInformativoForm } from "@/components/CreaQuestionarioInformativoForm";
import { PaginaNuovoQuestionario } from "@/components/PaginaNuovoQuestionario";

// Pagina di CreaQuestionarioInformativo (RF_MD_7). Il proxy riserva l'area al medico; l'API
// verifica che il paziente sia associato a lui prima di salvare.
export default function CreaQuestionarioInformativoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <PaginaNuovoQuestionario
      params={params}
      titolo="Crea questionario informativo"
      descrizione="Scrivi le domande per conoscere lo stato del paziente. Dopo il salvataggio potrai inviarlo."
      percorsoBaseScheda="/medico/pazienti"
      form={(pazienteId) => (
        <CreaQuestionarioInformativoForm pazienteId={pazienteId} />
      )}
    />
  );
}
