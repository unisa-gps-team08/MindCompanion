import {
  AREE_COGNITIVE,
  ErroreGenerazione,
  LIVELLI,
  NUMERO_ESERCIZI_MAX,
  NUMERO_ESERCIZI_MIN,
  type AreaCognitiva,
  type EsercizioGenerato,
  type Livello,
  type Obiettivi,
  type PrestazioniPerArea,
} from "./tipi";

// Obiettivi della sessione (#87): quante prove per area e di che difficoltà, calcolati una
// volta prima dell'evoluzione. Il livello del medico resta il riferimento: l'adattamento
// sposta la difficoltà di mezzo livello al massimo.

/** Accuratezza usata per un'area senza dati. */
const PRESTAZIONE_NEUTRA = 0.5;
const SOGLIA_DIFFICOLTA_BASSA = 0.5;
const SOGLIA_DIFFICOLTA_ALTA = 0.85;
const SPOSTAMENTO_DIFFICOLTA = 0.5;

type ConteggiPerArea = Record<AreaCognitiva, number>;

/**
 * Controlla livello e numero di esercizi del piano (RF_MD_1).
 * Lancia `ErroreGenerazione("PARAMETRI_NON_VALIDI")` se non sono interi ammessi.
 */
export function validaParametri(
  livello: number,
  numero: number,
): asserts livello is Livello {
  if (!(LIVELLI as readonly number[]).includes(livello)) {
    throw new ErroreGenerazione(
      "PARAMETRI_NON_VALIDI",
      "Il livello deve essere un intero da 1 a 5.",
    );
  }
  if (
    !Number.isInteger(numero) ||
    numero < NUMERO_ESERCIZI_MIN ||
    numero > NUMERO_ESERCIZI_MAX
  ) {
    throw new ErroreGenerazione(
      "PARAMETRI_NON_VALIDI",
      `Il numero di esercizi deve essere un intero da ${NUMERO_ESERCIZI_MIN} a ${NUMERO_ESERCIZI_MAX}.`,
    );
  }
}

/** Accuratezza di un'area tra 0 e 1; 0,5 se manca o non è un numero valido. */
function prestazione(
  prestazioni: PrestazioniPerArea | undefined,
  area: AreaCognitiva,
): number {
  const valore = prestazioni?.[area];
  if (valore === undefined || !Number.isFinite(valore))
    return PRESTAZIONE_NEUTRA;
  return Math.min(1, Math.max(0, valore));
}

/** Indice dell'area con il valore più alto (o più basso), a parità quella che viene prima. */
function areaEstrema(
  valori: ConteggiPerArea,
  ammessa: (area: AreaCognitiva) => boolean,
  piuAlto: boolean,
): AreaCognitiva | undefined {
  let scelta: AreaCognitiva | undefined;
  for (const area of AREE_COGNITIVE) {
    if (!ammessa(area)) continue;
    if (
      scelta === undefined ||
      (piuAlto ? valori[area] > valori[scelta] : valori[area] < valori[scelta])
    ) {
      scelta = area;
    }
  }
  return scelta;
}

/**
 * Quote per area con il metodo dei resti maggiori: peso 1,5 − p, almeno 1 prova per area,
 * nessuna area oltre ceil(n / 2). Senza prestazioni: n = 10 → 4/3/3, n = 5 → 2/2/1.
 */
function calcolaQuote(
  numero: number,
  prestazioni: PrestazioniPerArea | undefined,
): ConteggiPerArea {
  const pesi = {} as ConteggiPerArea;
  for (const area of AREE_COGNITIVE)
    pesi[area] = 1.5 - prestazione(prestazioni, area);
  const totalePesi = AREE_COGNITIVE.reduce(
    (somma, area) => somma + pesi[area],
    0,
  );

  const quote = {} as ConteggiPerArea;
  const resti = {} as ConteggiPerArea;
  for (const area of AREE_COGNITIVE) {
    const esatta = (numero * pesi[area]) / totalePesi;
    quote[area] = Math.floor(esatta);
    resti[area] = esatta - quote[area];
  }

  let daAssegnare =
    numero - AREE_COGNITIVE.reduce((somma, area) => somma + quote[area], 0);
  const assegnate = new Set<AreaCognitiva>();
  while (daAssegnare > 0) {
    const area = areaEstrema(resti, (a) => !assegnate.has(a), true);
    if (area === undefined) break;
    quote[area]++;
    assegnate.add(area);
    daAssegnare--;
  }

  const massimo = Math.ceil(numero / 2);
  for (const area of AREE_COGNITIVE) {
    while (quote[area] < 1) {
      const donatrice = areaEstrema(
        quote,
        (a) => a !== area && quote[a] > 1,
        true,
      );
      if (donatrice === undefined) break;
      quote[donatrice]--;
      quote[area]++;
    }
  }
  for (const area of AREE_COGNITIVE) {
    while (quote[area] > massimo) {
      const ricevente = areaEstrema(
        quote,
        (a) => a !== area && quote[a] < massimo,
        false,
      );
      if (ricevente === undefined) break;
      quote[area]--;
      quote[ricevente]++;
    }
  }
  return quote;
}

/** L − 0,5 se l'area va male, L + 0,5 se va molto bene, altrimenti L; sempre tra 1 e 5. */
function difficoltaObiettivo(livello: Livello, p: number): number {
  let difficolta: number = livello;
  if (p < SOGLIA_DIFFICOLTA_BASSA) difficolta -= SPOSTAMENTO_DIFFICOLTA;
  else if (p > SOGLIA_DIFFICOLTA_ALTA) difficolta += SPOSTAMENTO_DIFFICOLTA;
  return Math.min(5, Math.max(1, difficolta));
}

/** Quote e difficoltà obiettivo per area, da livello, numero di esercizi e prestazioni recenti. */
export function calcolaObiettivi(
  livello: Livello,
  numero: number,
  prestazioni?: PrestazioniPerArea,
): Obiettivi {
  validaParametri(livello, numero);
  const difficolta = {} as ConteggiPerArea;
  for (const area of AREE_COGNITIVE) {
    difficolta[area] = difficoltaObiettivo(
      livello,
      prestazione(prestazioni, area),
    );
  }
  return { quote: calcolaQuote(numero, prestazioni), difficolta };
}

/**
 * Vero se i conteggi rimasti si possono mettere in fila senza due aree uguali vicine,
 * sapendo che il primo non può essere dell'area `precedente`.
 */
function ordinabile(
  conteggi: ConteggiPerArea,
  precedente: AreaCognitiva | undefined,
): boolean {
  const totale = AREE_COGNITIVE.reduce(
    (somma, area) => somma + conteggi[area],
    0,
  );
  const massimo = Math.max(...AREE_COGNITIVE.map((area) => conteggi[area]));
  if (massimo > Math.ceil(totale / 2)) return false;
  // Con un totale dispari l'area più numerosa deve aprire la fila: non può essere la precedente.
  return !(
    precedente &&
    totale % 2 === 1 &&
    conteggi[precedente] === (totale + 1) / 2
  );
}

/**
 * Ordina la sessione: per primo l'esercizio con difficoltà stimata più bassa (riscaldamento,
 * RNF_USA_1), poi a ogni passo l'area con più esercizi rimasti diversa dalla precedente.
 * Due esercizi consecutivi non sono mai della stessa area.
 */
export function ordinaSessione(
  esercizi: readonly EsercizioGenerato[],
  stimaDifficolta: (esercizio: EsercizioGenerato) => number,
): EsercizioGenerato[] {
  const rimasti = [...esercizi];
  const conteggi = {} as ConteggiPerArea;
  for (const area of AREE_COGNITIVE)
    conteggi[area] = rimasti.filter((e) => e.area === area).length;

  const ordinati: EsercizioGenerato[] = [];
  const estrai = (indice: number) => {
    const [esercizio] = rimasti.splice(indice, 1);
    conteggi[esercizio.area]--;
    ordinati.push(esercizio);
  };

  // Riscaldamento: il più facile tra quelli che lasciano ordinabile il resto della sessione.
  const candidati = rimasti
    .map((esercizio, indice) => ({
      indice,
      stima: stimaDifficolta(esercizio),
      area: esercizio.area,
    }))
    .filter(({ area }) => {
      const dopo = { ...conteggi, [area]: conteggi[area] - 1 };
      return ordinabile(dopo, area);
    })
    .sort((a, b) => a.stima - b.stima || a.indice - b.indice);
  if (candidati.length > 0) estrai(candidati[0].indice);

  while (rimasti.length > 0) {
    const precedente = ordinati.at(-1)?.area;
    const area =
      areaEstrema(conteggi, (a) => a !== precedente && conteggi[a] > 0, true) ??
      areaEstrema(conteggi, (a) => conteggi[a] > 0, true);
    if (area === undefined) break;
    estrai(rimasti.findIndex((esercizio) => esercizio.area === area));
  }
  return ordinati;
}
