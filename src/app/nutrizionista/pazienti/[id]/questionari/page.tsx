import { ElencoQuestionariAlimentari } from "@/components/ElencoQuestionariAlimentari";
import { PaginaQuestionariPaziente } from "@/components/PaginaQuestionariPaziente";

type ParametriPagina = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ esito?: string }>;
};

// Questionari alimentari del paziente associato (RF_NT_3): stato e date, creazione e invio. Il
// proxy riserva l'area al nutrizionista; l'API verifica l'associazione con il paziente.
export default function QuestionariAlimentariPage(props: ParametriPagina) {
  return (
    <PaginaQuestionariPaziente
      {...props}
      titolo="Questionari alimentari"
      descrizione="Crea il questionario e invialo a un tutore del paziente o, se non ha tutori, al paziente."
      percorsoBaseScheda="/nutrizionista/pazienti"
      elenco={(pazienteId, appenaCreato) => (
        <ElencoQuestionariAlimentari
          pazienteId={pazienteId}
          appenaCreato={appenaCreato}
        />
      )}
    />
  );
}
