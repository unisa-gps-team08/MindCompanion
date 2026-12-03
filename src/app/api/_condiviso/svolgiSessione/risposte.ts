import { connectDB } from "@/db/connect";
import {
  FEEDBACK_AIUTI_ESAURITI,
  FEEDBACK_CORRETTO,
} from "@/db/generatore/banche/incoraggiamenti";
import {
  ErroreTransizioneSessione,
  getAiuto,
  riprendi,
  salvaAvanzamento,
  verificaRisposta,
  type RispostaEsercizio,
  type SessioneStimolazioneDettaglio,
} from "@/db/models/SessioneStimolazione";
import {
  contaErroriConfermati,
  isEsercizioConcluso,
  trovaIndicePrimoEsercizioNonConcluso,
} from "@/db/sessioneStimolazione/cicloVita";
import { richiediRuolo } from "@/lib/autorizzazione";
import {
  validaRispostaEsercizioInput,
  type LivelloAiutoSessione,
  type RispostaInvioRisposta,
} from "@/lib/sessioneStimolazione";
import {
  caricaSessioneDelPaziente,
  risposta503,
  rispostaJson,
  sanitizzaEsercizio,
  scegliFeedback,
  sospendiBestEffort,
} from "./supporto";

type ContestoSessione = { params: Promise<{ id: string }> };

function costruisciEsitoAvanzamento(
  sessione: SessioneStimolazioneDettaglio,
  indiceEsercizio: number,
  rispostaRegistrata: RispostaEsercizio,
): RispostaInvioRisposta {
  const esercizio = sessione.esercizi[indiceEsercizio];
  const totale = sessione.esercizi.length;
  const indiceProssimo = trovaIndicePrimoEsercizioNonConcluso(
    sessione.esercizi,
  );
  const sequenzaCompletata = indiceProssimo === -1;
  const corretta = rispostaRegistrata.corretta;

  return {
    sessioneId: sessione.id,
    esercizioId: esercizio.id,
    esito: corretta ? "CORRETTA" : "AIUTI_ESAURITI",
    corretta,
    esercizioConcluso: true,
    livelloAiuto: rispostaRegistrata.livelloAiuto,
    aiuto: null,
    feedback: scegliFeedback(
      corretta ? FEEDBACK_CORRETTO : FEEDBACK_AIUTI_ESAURITI,
      indiceEsercizio,
    ),
    sequenzaCompletata,
    prossimoEsercizio: sequenzaCompletata
      ? null
      : sanitizzaEsercizio(sessione.esercizi[indiceProssimo]),
    indice: sequenzaCompletata ? totale : indiceProssimo,
    totale,
  };
}

function costruisciEsitoRisposta(
  sessione: SessioneStimolazioneDettaglio,
  indiceEsercizio: number,
  rispostaRegistrata: RispostaEsercizio,
): RispostaInvioRisposta {
  if (rispostaRegistrata.corretta || rispostaRegistrata.livelloAiuto >= 2) {
    return costruisciEsitoAvanzamento(
      sessione,
      indiceEsercizio,
      rispostaRegistrata,
    );
  }

  const esercizio = sessione.esercizi[indiceEsercizio];
  const nuovoLivello = (rispostaRegistrata.livelloAiuto + 1) as 1 | 2;
  return {
    sessioneId: sessione.id,
    esercizioId: esercizio.id,
    esito: "AIUTO",
    corretta: false,
    esercizioConcluso: false,
    livelloAiuto: nuovoLivello,
    aiuto: getAiuto(esercizio, nuovoLivello) ?? null,
    feedback: null,
    sequenzaCompletata: false,
    prossimoEsercizio: null,
    indice: indiceEsercizio,
    totale: sessione.esercizi.length,
  };
}

/**
 * POST /api/patient/sessions/[id]/answers (SD_UC_PZ_1 passi 5-6, RF_PZ_6, RNF_AFF_1):
 * valuta la risposta sul server, salva in modo cifrato con `salvaAvanzamento` e gestisce
 * idempotenza su retry con la stessa coppia `(esercizioId, tentativo)`.
 */
export async function POSTRispostaEsercizio(
  request: Request,
  { params }: ContestoSessione,
): Promise<Response> {
  try {
    const { utente, risposta } = await richiediRuolo("PAZIENTE");
    if (risposta) return risposta;

    const esitoInput = validaRispostaEsercizioInput(
      await request.json().catch(() => null),
    );
    if (!esitoInput.valido) {
      return rispostaJson({ errore: esitoInput.errore }, 400);
    }

    const { id } = await params;
    await connectDB();

    const caricata = await caricaSessioneDelPaziente(id, utente._id.toString());
    if (caricata.risposta) return caricata.risposta;

    let sessione = caricata.sessione;
    if (sessione.stato === "COMPLETATA" || sessione.stato === "INTERROTTA") {
      return rispostaJson(
        { errore: "La sessione è già terminata e non accetta altre risposte." },
        409,
      );
    }

    if (sessione.stato === "SOSPESA") {
      sessione = (await riprendi(sessione.id)).sessione;
    }

    const { esercizioId, rispostaData, tentativo } = esitoInput.valori;
    const indiceEsercizio = sessione.esercizi.findIndex(
      (voce) => voce.id === esercizioId,
    );
    if (indiceEsercizio === -1) {
      return rispostaJson(
        { errore: "Esercizio non trovato nella sessione." },
        404,
      );
    }

    const esercizio = sessione.esercizi[indiceEsercizio];
    const livelloRichiesto = (tentativo - 1) as LivelloAiutoSessione;

    // Idempotenza (RNF_AFF_1): stessa coppia (esercizioId, tentativo) già salvata -> restituisce l'esito.
    const rispostaGiaSalvata = esercizio.risposte.find(
      (voce) => voce.confermata && voce.livelloAiuto === livelloRichiesto,
    );
    if (rispostaGiaSalvata) {
      return rispostaJson(
        costruisciEsitoRisposta(sessione, indiceEsercizio, rispostaGiaSalvata),
        200,
      );
    }

    if (isEsercizioConcluso(esercizio.risposte)) {
      return rispostaJson(
        { errore: "Questo esercizio è già stato completato." },
        409,
      );
    }

    if (
      indiceEsercizio !==
      trovaIndicePrimoEsercizioNonConcluso(sessione.esercizi)
    ) {
      return rispostaJson(
        { errore: "Completa prima l'esercizio corrente della sessione." },
        409,
      );
    }

    if (livelloRichiesto !== contaErroriConfermati(esercizio.risposte)) {
      return rispostaJson(
        { errore: "Il tentativo indicato non è coerente con lo stato dell'esercizio." },
        409,
      );
    }

    const corretta = verificaRisposta(esercizio, rispostaData);
    try {
      sessione = await salvaAvanzamento(sessione.id, esercizio.id, {
        rispostaData,
        corretta,
        livelloAiuto: livelloRichiesto,
        confermata: true,
      });
    } catch (errore: unknown) {
      if (errore instanceof ErroreTransizioneSessione) {
        return rispostaJson({ errore: errore.message }, 409);
      }
      await sospendiBestEffort(sessione.id);
      return risposta503("Connessione interrotta, risposte confermate salvate.");
    }

    const salvata = sessione.esercizi[indiceEsercizio].risposte.find(
      (voce) => voce.confermata && voce.livelloAiuto === livelloRichiesto,
    );
    return salvata
      ? rispostaJson(
          costruisciEsitoRisposta(sessione, indiceEsercizio, salvata),
          200,
        )
      : risposta503();
  } catch {
    return risposta503();
  }
}
