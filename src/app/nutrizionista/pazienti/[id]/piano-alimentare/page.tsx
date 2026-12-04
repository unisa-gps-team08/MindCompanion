import { PianoAlimentareAssociatoPage } from "@/components/PianoAlimentareAssociatoPage";

// Pagina del piano alimentare del paziente lato nutrizionista (RF_NT_7, SC_NT_4). La scheda
// paziente (RF_NT_6) porta qui.
export default function PianoAlimentareNutrizionistaPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <PianoAlimentareAssociatoPage
      params={params}
      percorsoBaseScheda="/nutrizionista/pazienti"
      endpointApiBase="/api/nutritionist/patients"
      gestionePiano
    />
  );
}
