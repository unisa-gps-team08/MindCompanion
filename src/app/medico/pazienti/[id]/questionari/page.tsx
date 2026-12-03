import { ElencoQuestionariInformativi } from "@/components/ElencoQuestionariInformativi";
import { PaginaQuestionariPaziente } from "@/components/PaginaQuestionariPaziente";

type ParametriPagina = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ esito?: string }>;
};

// Questionari informativi del paziente associato (RF_MD_7, RF_MD_9): stato e date, creazione e
// invio. Il proxy riserva l'area al medico; l'API verifica l'associazione con il paziente.
export default function QuestionariInformativiPage(props: ParametriPagina) {
  return (
    <PaginaQuestionariPaziente
      {...props}
      titolo="Questionari informativi"
      descrizione="Crea il questionario e invialo a un tutore del paziente o, se non ha tutori, al paziente."
      percorsoBaseScheda="/medico/pazienti"
      elenco={(pazienteId, appenaCreato) => (
        <ElencoQuestionariInformativi
          pazienteId={pazienteId}
          appenaCreato={appenaCreato}
        />
      )}
    />
  );
}
