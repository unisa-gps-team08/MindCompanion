import {
  ELITE,
  DIMENSIONE_TORNEO,
  MAX_TENTATIVI_GENE,
  PROBABILITA_LIVELLO_VICINO,
  QUOTA_MUTAZIONE_FAMIGLIA,
} from "./configurazione";
import { famigliaDi, famiglieDi } from "./registro";
import {
  AREE_COGNITIVE,
  LIVELLI,
  MOTIVI_SCARTO,
  type AreaCognitiva,
  type Casuale,
  type EsercizioGenerato,
  type FamigliaEsercizio,
  type Individuo,
  type Livello,
  type MotivoScarto,
  type Obiettivi,
} from "./tipi";
import { validaEsercizio, validaNonDuplicato } from "./validatori";

// Operatori genetici (#87): creazione di geni e individui, selezione, crossover, mutazione e
// riparazione. Ogni gene che esce da qui ha superato V1–V5, e ogni individuo V6: i vincoli
// rigidi valgono per tutta la popolazione, non solo per il risultato.

/** Stato condiviso dagli operatori durante una generazione. */
export type ContestoOperatori = {
  casuale: Casuale;
  /** Livello del piano: i geni nascono a L o a L±1. */
  livello: Livello;
  /** Conteggio degli scarti per motivo, per le statistiche. */
  scarti: Record<MotivoScarto, number>;
};

/** Contatori degli scarti tutti a zero. */
export function nuoviScarti(): Record<MotivoScarto, number> {
  return Object.fromEntries(
    MOTIVI_SCARTO.map((motivo) => [motivo, 0]),
  ) as Record<MotivoScarto, number>;
}

/** L con probabilità 0,5, L−1 e L+1 con 0,25 ciascuno; L se il vicino non è supportato. */
function livelloDiGenerazione(
  contesto: ContestoOperatori,
  famiglia: FamigliaEsercizio,
): Livello {
  const estrazione = contesto.casuale.numero();
  const spostamento =
    estrazione < PROBABILITA_LIVELLO_VICINO
      ? -1
      : estrazione < 2 * PROBABILITA_LIVELLO_VICINO
        ? 1
        : 0;
  const vicino = LIVELLI.find(
    (livello) => livello === contesto.livello + spostamento,
  );
  return vicino !== undefined && famiglia.livelliSupportati.includes(vicino)
    ? vicino
    : contesto.livello;
}

/** Un tentativo con una famiglia: l'esercizio se supera V1–V6, altrimenti conta lo scarto. */
function tentaGene(
  contesto: ContestoOperatori,
  famiglia: FamigliaEsercizio,
  chiaviPresenti: ReadonlySet<string>,
): EsercizioGenerato | undefined {
  let esercizio: EsercizioGenerato;
  try {
    esercizio = famiglia.genera(
      contesto.casuale,
      livelloDiGenerazione(contesto, famiglia),
    );
  } catch {
    // Una famiglia che fallisce non deve fermare la sessione: il tentativo è uno scarto.
    contesto.scarti.STRUTTURA++;
    return undefined;
  }
  return accettaGene(contesto, esercizio, famiglia, chiaviPresenti);
}

/** Applica V1–V6 a un gene già creato; conta lo scarto se non passa. */
function accettaGene(
  contesto: ContestoOperatori,
  esercizio: EsercizioGenerato,
  famiglia: FamigliaEsercizio,
  chiaviPresenti: ReadonlySet<string>,
): EsercizioGenerato | undefined {
  const esito = validaEsercizio(esercizio, famiglia);
  if (!esito.valido) {
    contesto.scarti[esito.motivo]++;
    return undefined;
  }
  const duplicato = validaNonDuplicato(esercizio, chiaviPresenti);
  if (!duplicato.valido) {
    contesto.scarti[duplicato.motivo]++;
    return undefined;
  }
  return esercizio;
}

/**
 * Crea un gene valido dell'area. Prova prima la famiglia preferita, poi le altre in ordine
 * casuale, ognuna fino a `MAX_TENTATIVI_GENE` volte. `undefined` se nessuna ci riesce.
 */
export function creaGene(
  contesto: ContestoOperatori,
  area: AreaCognitiva,
  chiaviPresenti: ReadonlySet<string> = new Set(),
  preferita?: FamigliaEsercizio,
): EsercizioGenerato | undefined {
  const altre = contesto.casuale.mescola(
    famiglieDi(area, contesto.livello).filter(
      (famiglia) => famiglia !== preferita,
    ),
  );
  for (const famiglia of preferita ? [preferita, ...altre] : altre) {
    for (let tentativo = 0; tentativo < MAX_TENTATIVI_GENE; tentativo++) {
      const gene = tentaGene(contesto, famiglia, chiaviPresenti);
      if (gene) return gene;
    }
  }
  return undefined;
}

/**
 * Crea una sessione candidata con le quote degli obiettivi. In ogni area i tipi ruotano:
 * nessuno si ripete finché non sono stati usati tutti. `undefined` se un gene non si crea.
 */
export function creaIndividuo(
  contesto: ContestoOperatori,
  obiettivi: Obiettivi,
): EsercizioGenerato[] | undefined {
  const esercizi: EsercizioGenerato[] = [];
  const chiavi = new Set<string>();
  for (const area of AREE_COGNITIVE) {
    const ordine = contesto.casuale.mescola(famiglieDi(area, contesto.livello));
    for (let indice = 0; indice < obiettivi.quote[area]; indice++) {
      const gene = creaGene(
        contesto,
        area,
        chiavi,
        ordine[indice % Math.max(1, ordine.length)],
      );
      if (!gene) return undefined;
      esercizi.push(gene);
      chiavi.add(gene.chiave);
    }
  }
  return esercizi;
}

/** Estrae `DIMENSIONE_TORNEO` individui e restituisce quello con fitness più alta. */
export function selezionaTorneo(
  popolazione: readonly Individuo[],
  casuale: Casuale,
): Individuo {
  const partecipanti = casuale.campiona(
    popolazione,
    Math.min(DIMENSIONE_TORNEO, popolazione.length),
  );
  return partecipanti.reduce((migliore, individuo) =>
    individuo.fitness > migliore.fitness ? individuo : migliore,
  );
}

/** I migliori `ELITE` individui, copiati senza modifiche nella generazione successiva. */
export function elite(popolazione: readonly Individuo[]): Individuo[] {
  return [...popolazione].sort((a, b) => b.fitness - a.fitness).slice(0, ELITE);
}

/**
 * Per ogni area il figlio prende tutti gli esercizi di quell'area da A o da B, con probabilità
 * 0,5. I genitori hanno le stesse quote, quindi anche il figlio le rispetta.
 */
export function crossoverPerArea(
  genitoreA: readonly EsercizioGenerato[],
  genitoreB: readonly EsercizioGenerato[],
  casuale: Casuale,
): EsercizioGenerato[] {
  return AREE_COGNITIVE.flatMap((area) =>
    (casuale.numero() < 0.5 ? genitoreA : genitoreB).filter(
      (esercizio) => esercizio.area === area,
    ),
  );
}

/** Variante del gene con `famiglia.muta`; `undefined` se non supera V1–V5. */
function mutaConFamiglia(
  contesto: ContestoOperatori,
  gene: EsercizioGenerato,
): EsercizioGenerato | undefined {
  const famiglia = famigliaDi(gene.tipo);
  if (!famiglia) return undefined;
  let variante: EsercizioGenerato;
  try {
    variante = famiglia.muta(gene, contesto.casuale);
  } catch {
    contesto.scarti.STRUTTURA++;
    return undefined;
  }
  // Il duplicato si controlla dopo, in `ripara`, su tutto l'individuo.
  return accettaGene(contesto, variante, famiglia, new Set());
}

/**
 * Ogni gene muta con probabilità 1/n: metà delle volte una piccola variante della stessa
 * famiglia, metà un gene nuovo della stessa area. Un gene mutato non valido lascia l'originale.
 */
export function muta(
  contesto: ContestoOperatori,
  esercizi: readonly EsercizioGenerato[],
): EsercizioGenerato[] {
  const probabilita = 1 / esercizi.length;
  return esercizi.map((gene) => {
    if (contesto.casuale.numero() >= probabilita) return gene;
    const mutato =
      contesto.casuale.numero() < QUOTA_MUTAZIONE_FAMIGLIA
        ? mutaConFamiglia(contesto, gene)
        : creaGene(contesto, gene.area);
    return mutato ?? gene;
  });
}

/**
 * Dopo crossover e mutazione rigenera ogni gene con chiave già presente, nella stessa area.
 * `undefined` se un gene non si può rigenerare: il figlio va scartato.
 */
export function ripara(
  contesto: ContestoOperatori,
  esercizi: readonly EsercizioGenerato[],
): EsercizioGenerato[] | undefined {
  const chiavi = new Set<string>();
  const riparati: EsercizioGenerato[] = [];
  for (const gene of esercizi) {
    let valido: EsercizioGenerato | undefined = gene;
    if (chiavi.has(gene.chiave)) {
      contesto.scarti.DUPLICATO++;
      valido = creaGene(
        contesto,
        gene.area,
        new Set([...chiavi, ...esercizi.map((altro) => altro.chiave)]),
      );
    }
    if (!valido) return undefined;
    chiavi.add(valido.chiave);
    riparati.push(valido);
  }
  return riparati;
}
