import { AndamentoPersonalePaziente } from "@/components/AndamentoPersonalePaziente";
import { IntestazionePagina } from "@/components/IntestazionePagina";

// Storico e andamento del paziente (RF_PZ_2, SC_PZ_4).
export default function AndamentoPazientePage() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 py-2 sm:py-4">
      <IntestazionePagina titolo="Storico e Andamento" />
      <AndamentoPersonalePaziente />
    </section>
  );
}
