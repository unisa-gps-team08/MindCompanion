import { CATEGORIA_PAROLA } from "./famiglie/linguaggio/categoriaParola";
import { INTRUSO_SEMANTICO } from "./famiglie/linguaggio/intrusoSemantico";
import type { AreaCognitiva, FamigliaEsercizio, Livello, TipoEsercizio } from "./tipi";

// Ogni famiglia di #88, #89 e #90 aggiunge qui una riga, senza altre modifiche al nucleo.
export const FAMIGLIE: readonly FamigliaEsercizio[] = [
  // Linguaggio (#88)
  INTRUSO_SEMANTICO,
  CATEGORIA_PAROLA,
];

/** Famiglie di un'area che supportano il livello indicato. */
export function famiglieDi(area: AreaCognitiva, livello: Livello): FamigliaEsercizio[] {
  return FAMIGLIE.filter((famiglia) => famiglia.area === area && famiglia.livelliSupportati.includes(livello));
}

/** Famiglia che genera un tipo di esercizio, se registrata. */
export function famigliaDi(tipo: TipoEsercizio): FamigliaEsercizio | undefined {
  return FAMIGLIE.find((famiglia) => famiglia.tipo === tipo);
}
