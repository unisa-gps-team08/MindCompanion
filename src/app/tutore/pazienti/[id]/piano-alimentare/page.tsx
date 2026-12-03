import { PianoAlimentareAssociatoPage } from "@/components/PianoAlimentareAssociatoPage";

// Pagina del piano alimentare del paziente lato tutore (RF_TT_1): sola lettura.
export default function PianoAlimentareTutorePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <PianoAlimentareAssociatoPage
      params={params}
      percorsoBaseScheda="/tutore/pazienti"
      endpointApiBase="/api/guardian/patients"
      gestionePiano={false}
    />
  );
}
