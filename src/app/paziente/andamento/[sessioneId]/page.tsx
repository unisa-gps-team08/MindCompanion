import { DettaglioSessionePaziente } from "@/components/DettaglioSessionePaziente";
import { IntestazionePagina } from "@/components/IntestazionePagina";

// Dettaglio delle risposte di una sessione del paziente (RF_PZ_2, SC_PZ_4).
export default async function DettaglioSessionePage({
  params,
}: {
  params: Promise<{ sessioneId: string }>;
}) {
  const { sessioneId } = await params;
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 py-2 sm:py-4">
      <IntestazionePagina titolo="Dettaglio sessione" />
      <DettaglioSessionePaziente sessioneId={sessioneId} />
    </section>
  );
}
