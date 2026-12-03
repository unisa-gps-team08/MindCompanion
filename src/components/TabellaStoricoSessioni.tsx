import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formattaDataSessione,
  formattaStatoSessione,
  type SessioneAndamento,
  type StatoSessione,
} from "@/lib/andamento";
import { cn } from "@/lib/utils";

type TabellaStoricoSessioniProps = {
  sessioni: readonly SessioneAndamento[];
};

const STILE_BADGE_STATO: Readonly<Record<StatoSessione, string>> = {
  COMPLETATA: "border-success/30 bg-success/10 text-success",
  INTERROTTA: "border-destructive/30 bg-destructive/10 text-destructive",
  SOSPESA: "border-border bg-secondary text-secondary-foreground",
  IN_SVOLGIMENTO: "border-primary/30 bg-primary/10 text-primary",
};

/**
 * Tabella "Storico sessioni" del mockup UI_MD_1 (RF_MD_2, RF_TT_2):
 * data, esercizi svolti su totali, punteggio e stato della sessione.
 */
export function TabellaStoricoSessioni({
  sessioni,
}: TabellaStoricoSessioniProps) {
  return (
    <section
      aria-labelledby="titolo-storico-sessioni"
      className="flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="titolo-storico-sessioni" className="text-lg font-semibold">
          Storico sessioni
        </h2>
        <span className="text-xs text-muted-foreground">
          {sessioni.length}{" "}
          {sessioni.length === 1 ? "sessione registrata" : "sessioni registrate"}
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <Table>
          <TableHeader className="bg-secondary/70">
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4 font-semibold text-primary">
                Data
              </TableHead>
              <TableHead className="px-4 font-semibold text-primary">
                Esercizi svolti
              </TableHead>
              <TableHead className="px-4 font-semibold text-primary">
                Punteggio
              </TableHead>
              <TableHead className="px-4 font-semibold text-primary">
                Stato
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessioni.map((sessione) => (
              <TableRow key={sessione.id}>
                <TableCell className="px-4 py-3 font-medium text-foreground">
                  {formattaDataSessione(sessione.data)}
                </TableCell>
                <TableCell className="px-4 py-3 text-foreground">
                  {sessione.eserciziSvolti} / {sessione.eserciziTotali}
                </TableCell>
                <TableCell className="px-4 py-3 font-semibold text-foreground">
                  {sessione.punteggio !== null ? `${sessione.punteggio}%` : "—"}
                </TableCell>
                <TableCell className="px-4 py-3">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
                      STILE_BADGE_STATO[sessione.stato],
                    )}
                  >
                    {formattaStatoSessione(sessione.stato)}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
