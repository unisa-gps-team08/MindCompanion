import Link from "next/link";
import { Suspense, type ReactNode } from "react";

type PaginaNuovoQuestionarioProps = {
  params: Promise<{ id: string }>;
  titolo: string;
  descrizione: string;
  /** Base della scheda paziente del ruolo, es. /medico/pazienti. */
  percorsoBaseScheda: string;
  /** Form del ruolo, con il nome del RAD (es. CreaQuestionarioInformativoForm). */
  form: (pazienteId: string) => ReactNode;
};

// L'id del paziente è noto solo a runtime: il form si legge dentro Suspense.
async function FormDelPaziente({
  params,
  percorsoBaseScheda,
  form,
}: PaginaNuovoQuestionarioProps) {
  const { id } = await params;
  return (
    <>
      <Link
        href={`${percorsoBaseScheda}/${encodeURIComponent(id)}/questionari`}
        className="inline-flex min-h-11 items-center self-start text-lg underline underline-offset-4"
      >
        ← Torna ai questionari
      </Link>
      {form(id)}
    </>
  );
}

// Pagina di creazione del questionario, comune a CreaQuestionarioInformativo (RF_MD_7) e a
// CreaQuestionarioAlimentare (RF_NT_3). L'API verifica l'associazione prima di salvare.
export function PaginaNuovoQuestionario(props: PaginaNuovoQuestionarioProps) {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">{props.titolo}</h1>
        <p className="text-lg text-muted-foreground">{props.descrizione}</p>
      </div>
      <Suspense fallback={<p className="text-lg">Caricamento del form…</p>}>
        <FormDelPaziente {...props} />
      </Suspense>
    </section>
  );
}
