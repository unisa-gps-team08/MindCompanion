import { APERTURE_AIUTO } from "./banche/incoraggiamenti";
import { PAROLE_VIETATE } from "./banche/paroleVietate";
import { SEGNI_AMMESSI, SIMBOLI } from "./banche/simboli";
import {
  MAX_CARATTERI_OPZIONE,
  MAX_CARATTERI_STIMOLO,
  MAX_ELEMENTI_MEMORIZZAZIONE,
  MAX_PAROLE_AIUTO,
  MAX_PAROLE_QUESITO,
  MAX_SECONDI_MEMORIZZAZIONE,
  MIN_ELEMENTI_MEMORIZZAZIONE,
  MIN_SECONDI_MEMORIZZAZIONE,
  PARAMETRI_LIVELLO,
} from "./configurazione";
import { contaParole, normalizza } from "./normalizza";
import { famigliaDi } from "./registro";
import {
  AREE_COGNITIVE,
  LIVELLI,
  TIPI_ESERCIZIO,
  type AreaCognitiva,
  type EsercizioGenerato,
  type FamigliaEsercizio,
  type MotivoScarto,
} from "./tipi";

// Validatori V1–V7 (#87): vincoli rigidi. Un gene entra in un individuo solo se supera V1–V6;
// la sessione finale supera V7. Il tempo può fermare l'evoluzione, mai far passare un esercizio
// non valido (SDD 1.2.1: la correttezza prevale sul tempo).

export type EsitoValidazioneEsercizio =
  { valido: true } | { valido: false; motivo: MotivoScarto };

const VALIDO: EsitoValidazioneEsercizio = { valido: true };
const scarto = (motivo: MotivoScarto): EsitoValidazioneEsercizio => ({
  valido: false,
  motivo,
});

const PAROLE_VIETATE_NORMALIZZATE = new Set(PAROLE_VIETATE.map(normalizza));
const SEGNI_CONSENTITI = new Set([...SIMBOLI, ...SEGNI_AMMESSI]);
const APERTURE_NORMALIZZATE = APERTURE_AIUTO.map(normalizza);

/** Parole di un testo normalizzato, senza punteggiatura. */
function parole(testo: string): string[] {
  return normalizza(testo)
    .split(/[^\p{L}\p{N}']+/u)
    .filter((parola) => parola !== "");
}

/** Vero se `cercato` compare in `testo` come parola o sequenza di parole intere. */
function contieneParoleIntere(testo: string, cercato: string): boolean {
  const paroleCercate = parole(cercato);
  if (paroleCercate.length === 0) return false;
  return ` ${parole(testo).join(" ")} `.includes(
    ` ${paroleCercate.join(" ")} `,
  );
}

/** Tutti i testi che il paziente vede. */
function testiVisibili(esercizio: EsercizioGenerato): string[] {
  return [
    esercizio.quesito,
    esercizio.stimolo ?? "",
    ...esercizio.opzioniRisposta,
    ...(esercizio.memorizzazione?.elementi ?? []),
    ...esercizio.aiuti,
  ];
}

/** V1: struttura coerente con la famiglia e con il livello. */
function validaStruttura(
  esercizio: EsercizioGenerato,
  famiglia: FamigliaEsercizio,
): boolean {
  const { area, tipo, livelloDifficolta, memorizzazione } = esercizio;
  if (
    !AREE_COGNITIVE.includes(area) ||
    !TIPI_ESERCIZIO.includes(tipo) ||
    !LIVELLI.includes(livelloDifficolta)
  ) {
    return false;
  }
  if (
    tipo !== famiglia.tipo ||
    area !== famiglia.area ||
    !famiglia.livelliSupportati.includes(livelloDifficolta)
  ) {
    return false;
  }
  if (esercizio.quesito.trim() === "" || esercizio.chiave.trim() === "")
    return false;
  if (
    esercizio.opzioniRisposta.length !==
    PARAMETRI_LIVELLO[livelloDifficolta].opzioni
  )
    return false;
  if (
    esercizio.aiuti.length !== 2 ||
    esercizio.aiuti.some((aiuto) => aiuto.trim() === "")
  )
    return false;

  if ((area === "MEMORIA") !== (memorizzazione !== undefined)) return false;
  if (memorizzazione) {
    const { elementi, secondi } = memorizzazione;
    if (
      elementi.length < MIN_ELEMENTI_MEMORIZZAZIONE ||
      elementi.length > MAX_ELEMENTI_MEMORIZZAZIONE
    )
      return false;
    if (
      secondi < MIN_SECONDI_MEMORIZZAZIONE ||
      secondi > MAX_SECONDI_MEMORIZZAZIONE
    )
      return false;
  }
  return true;
}

/**
 * V2: testi brevi e una sola azione (RNF_USA_3, RNF_USA_5, RNF_USA_6).
 * "Una sola azione" si approssima con un solo "?" o ":" in fondo al quesito: è un controllo
 * sulla forma, non sul significato. Per questo i quesiti sono frasi fisse scritte nelle famiglie,
 * mai composte da parti variabili, e i dati dell'esercizio stanno nello stimolo e nelle opzioni.
 */
function validaLeggibilita(esercizio: EsercizioGenerato): boolean {
  const quesito = esercizio.quesito.trim();
  const segniFinali = quesito.match(/[?:]/g) ?? [];
  if (contaParole(quesito) > MAX_PAROLE_QUESITO) return false;
  if (segniFinali.length !== 1 || !/[?:]$/.test(quesito)) return false;
  if (
    esercizio.opzioniRisposta.some(
      (opzione) => opzione.trim().length > MAX_CARATTERI_OPZIONE,
    )
  )
    return false;
  if ((esercizio.stimolo ?? "").trim().length > MAX_CARATTERI_STIMOLO)
    return false;
  return esercizio.aiuti.every(
    (aiuto) => contaParole(aiuto) <= MAX_PAROLE_AIUTO,
  );
}

/**
 * V3: una e una sola risposta esatta (RNF_FUN_2). La risposta non si prende dalla generazione:
 * la ricalcola il risolutore della famiglia. Un risolutore che lancia un errore conta come scarto.
 */
function validaUnivocitaConFamiglia(
  esercizio: EsercizioGenerato,
  famiglia: FamigliaEsercizio,
): boolean {
  const opzioni = esercizio.opzioniRisposta.map(normalizza);
  const corretta = normalizza(esercizio.rispostaCorretta);
  if (new Set(opzioni).size !== opzioni.length) return false;
  if (opzioni.filter((opzione) => opzione === corretta).length !== 1)
    return false;

  try {
    const risposte = famiglia.risolvi(esercizio).map(normalizza);
    return risposte.length === 1 && risposte[0] === corretta;
  } catch {
    return false;
  }
}

/** V4: due aiuti diversi, che non svelano la risposta e iniziano con una frase del catalogo. */
function validaAiuti(esercizio: EsercizioGenerato): boolean {
  const [primo, secondo] = esercizio.aiuti.map(normalizza);
  if (primo === secondo) return false;
  return esercizio.aiuti.every(
    (aiuto) =>
      !contieneParoleIntere(aiuto, esercizio.rispostaCorretta) &&
      APERTURE_NORMALIZZATE.some((apertura) =>
        normalizza(aiuto).startsWith(apertura),
      ),
  );
}

/** V5: niente parole vietate, solo simboli ammessi, nessun numero negativo. */
function validaContenuto(esercizio: EsercizioGenerato): boolean {
  return testiVisibili(esercizio).every((testo) => {
    if (parole(testo).some((parola) => PAROLE_VIETATE_NORMALIZZATE.has(parola)))
      return false;
    if (
      [...testo.matchAll(/\p{S}/gu)].some(
        ([segno]) => !SEGNI_CONSENTITI.has(segno),
      )
    )
      return false;
    // Negativo solo se il segno è attaccato al numero ("-3"): "12 − 3" è una sottrazione.
    return !/(^|[\s(])[-−]\d/u.test(testo);
  });
}

/** Applica V1–V5 in ordine e restituisce il primo motivo di scarto. */
export function validaEsercizio(
  esercizio: EsercizioGenerato,
  famiglia: FamigliaEsercizio,
): EsitoValidazioneEsercizio {
  if (!validaStruttura(esercizio, famiglia)) return scarto("STRUTTURA");
  if (!validaLeggibilita(esercizio)) return scarto("LEGGIBILITA");
  if (!validaUnivocitaConFamiglia(esercizio, famiglia))
    return scarto("UNIVOCITA");
  if (!validaAiuti(esercizio)) return scarto("AIUTI");
  if (!validaContenuto(esercizio)) return scarto("CONTENUTO");
  return VALIDO;
}

/** V6: la chiave non è già presente nell'individuo. */
export function validaNonDuplicato(
  esercizio: EsercizioGenerato,
  chiaviPresenti: ReadonlySet<string>,
): EsitoValidazioneEsercizio {
  return chiaviPresenti.has(esercizio.chiave) ? scarto("DUPLICATO") : VALIDO;
}

/**
 * Solo V3: è `haRispostaUnivoca()` del class diagram. Un esercizio di un tipo senza famiglia
 * registrata non è verificabile, quindi non è univoco.
 */
export function validaUnivocita(esercizio: EsercizioGenerato): boolean {
  const famiglia = famigliaDi(esercizio.tipo);
  return (
    famiglia !== undefined && validaUnivocitaConFamiglia(esercizio, famiglia)
  );
}

/**
 * V7 sulla sessione finale: n esercizi, quote per area rispettate, mai due esercizi consecutivi
 * della stessa area, chiavi tutte diverse. Se fallisce è un errore interno del generatore.
 */
export function validaSessione(
  esercizi: readonly EsercizioGenerato[],
  numero: number,
  quote: Readonly<Record<AreaCognitiva, number>>,
): boolean {
  if (esercizi.length !== numero) return false;
  if (
    new Set(esercizi.map((esercizio) => esercizio.chiave)).size !==
    esercizi.length
  )
    return false;
  if (
    esercizi.some(
      (esercizio, i) => i > 0 && esercizio.area === esercizi[i - 1].area,
    )
  )
    return false;
  return AREE_COGNITIVE.every(
    (area) =>
      esercizi.filter((esercizio) => esercizio.area === area).length ===
      quote[area],
  );
}
