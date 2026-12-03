import { CALCOLO_QUOTIDIANO } from "./famiglie/attenzione/calcoloQuotidiano";
import { CONFRONTO_CODICI } from "./famiglie/attenzione/confrontoCodici";
import { CONTA_SIMBOLI } from "./famiglie/attenzione/contaSimboli";
import { GIORNI_E_MESI } from "./famiglie/attenzione/giorniEMesi";
import { SEQUENZA_NUMERICA } from "./famiglie/attenzione/sequenzaNumerica";
import { CATEGORIA_PAROLA } from "./famiglie/linguaggio/categoriaParola";
import { COMPLETA_PROVERBIO } from "./famiglie/linguaggio/completaProverbio";
import { CONTRARIO } from "./famiglie/linguaggio/contrario";
import { INTRUSO_SEMANTICO } from "./famiglie/linguaggio/intrusoSemantico";
import { SINONIMO } from "./famiglie/linguaggio/sinonimo";
import { ABBINAMENTO_COPPIE } from "./famiglie/memoria/abbinamentoCoppie";
import { PAROLA_ASSENTE } from "./famiglie/memoria/parolaAssente";
import { PAROLA_PRESENTE } from "./famiglie/memoria/parolaPresente";
import { POSIZIONE_PAROLA } from "./famiglie/memoria/posizioneParola";
import { SEQUENZA_CIFRE } from "./famiglie/memoria/sequenzaCifre";
import type {
  AreaCognitiva,
  FamigliaEsercizio,
  Livello,
  TipoEsercizio,
} from "./tipi";

// Ogni famiglia di #88, #89 e #90 aggiunge qui una riga, senza altre modifiche al nucleo.
export const FAMIGLIE: readonly FamigliaEsercizio[] = [
  // Linguaggio (#88)
  INTRUSO_SEMANTICO,
  SINONIMO,
  CONTRARIO,
  COMPLETA_PROVERBIO,
  CATEGORIA_PAROLA,
  // Attenzione (#89)
  CONTA_SIMBOLI,
  SEQUENZA_NUMERICA,
  CALCOLO_QUOTIDIANO,
  GIORNI_E_MESI,
  CONFRONTO_CODICI,
  // Memoria (#90)
  PAROLA_PRESENTE,
  PAROLA_ASSENTE,
  SEQUENZA_CIFRE,
  ABBINAMENTO_COPPIE,
  POSIZIONE_PAROLA,
];

/** Famiglie di un'area che supportano il livello indicato. */
export function famiglieDi(
  area: AreaCognitiva,
  livello: Livello,
): FamigliaEsercizio[] {
  return FAMIGLIE.filter(
    (famiglia) =>
      famiglia.area === area && famiglia.livelliSupportati.includes(livello),
  );
}

/** Famiglia che genera un tipo di esercizio, se registrata. */
export function famigliaDi(tipo: TipoEsercizio): FamigliaEsercizio | undefined {
  return FAMIGLIE.find((famiglia) => famiglia.tipo === tipo);
}
