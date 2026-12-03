import { calcolaPunteggio } from "./calcoli";
import {
  ErroreTransizioneSessione,
  trovaIndicePrimoEsercizioNonConcluso,
  tuttiEserciziConclusi,
  verificaTransizione,
} from "./cicloVita";
import {
  mappaSessioneDettaglio,
  trovaSessioneOBattiErrore,
  type EsitoRipresaSessione,
  type SessioneStimolazioneDettaglio,
} from "./mapper";
import { leggiRisposteSubdocumento } from "./schema";
import type { StatoSessione } from "@/lib/andamento";

/**
 * sospendi() del class diagram (UC_PZ_1 E1.1):
 * porta la sessione da `IN_SVOLGIMENTO` a `SOSPESA` in seguito a perdita di connessione.
 */
export async function sospendi(
  sessioneId: string,
): Promise<SessioneStimolazioneDettaglio> {
  const documento = await trovaSessioneOBattiErrore(sessioneId);
  verificaTransizione(documento.stato as StatoSessione, "SOSPESA", "sospendi");

  documento.stato = "SOSPESA";
  await documento.save();
  return mappaSessioneDettaglio(documento);
}

/**
 * riprendi() del class diagram (UC_PZ_1 E1.2):
 * riattiva la sessione da `SOSPESA` a `IN_SVOLGIMENTO` e individua il primo esercizio non ancora
 * concluso (oppure segnala `tuttiEserciziConclusi: true` se tutti gli esercizi sono già conclusi).
 */
export async function riprendi(
  sessioneId: string,
): Promise<EsitoRipresaSessione> {
  const documento = await trovaSessioneOBattiErrore(sessioneId);
  verificaTransizione(
    documento.stato as StatoSessione,
    "IN_SVOLGIMENTO",
    "riprendi",
  );

  documento.stato = "IN_SVOLGIMENTO";
  await documento.save();

  const sessione = mappaSessioneDettaglio(documento);
  const indice = trovaIndicePrimoEsercizioNonConcluso(sessione.esercizi);
  if (indice === -1) {
    return {
      sessione,
      esercizioCorrente: null,
      indiceEsercizio: null,
      tuttiEserciziConclusi: true,
    };
  }
  return {
    sessione,
    esercizioCorrente: sessione.esercizi[indice],
    indiceEsercizio: indice,
    tuttiEserciziConclusi: false,
  };
}

/**
 * completa() del class diagram (RF_PZ_1, UC_PZ_1 passo 8):
 * verifica che tutti gli esercizi siano conclusi, calcola il punteggio (0..100), lo cifra con
 * AES-256 tramite setter Mongoose e porta la sessione a `COMPLETATA`.
 */
export async function completa(
  sessioneId: string,
): Promise<SessioneStimolazioneDettaglio> {
  const documento = await trovaSessioneOBattiErrore(sessioneId);
  verificaTransizione(
    documento.stato as StatoSessione,
    "COMPLETATA",
    "completa",
  );

  const eserciziDecifrati = documento.esercizi.map((esercizio) => ({
    risposte: leggiRisposteSubdocumento(esercizio),
  }));
  if (!tuttiEserciziConclusi(eserciziDecifrati)) {
    throw new ErroreTransizioneSessione(
      "Impossibile completare la sessione: non tutti gli esercizi sono stati conclusi.",
      documento.stato as StatoSessione,
      "completa",
      "COMPLETATA",
    );
  }

  documento.set("punteggio", calcolaPunteggio(eserciziDecifrati));
  documento.stato = "COMPLETATA";
  await documento.save();
  return mappaSessioneDettaglio(documento);
}
