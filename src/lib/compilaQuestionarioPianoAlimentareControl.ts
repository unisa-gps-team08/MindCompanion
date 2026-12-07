import { connectDB } from "@/db/connect";
import { Paziente } from "@/db/models/Paziente";
import {
  completaQuestionario,
  elencoQuestionariDestinatario,
  leggiQuestionarioDestinatario,
  salvaBozzaRisposte,
} from "@/db/models/Questionario";
import { richiediRuolo } from "@/lib/autorizzazione";
import {
  MESSAGGIO_GIA_COMPLETATO,
  validaBozzaRisposte,
  validaRisposte,
  type QuestionarioDaCompilare,
} from "@/lib/compilazioneQuestionario";
import type { TipoQuestionario } from "@/lib/questionario";

// CompilaQuestionarioPianoAlimentareControl (tabella oggetti del RAD, RF_PZ_4): servizio comune
// di compilazione dei questionari da parte del destinatario, come chiede la #129. Bozza,
// validazione e invio sono gli stessi per il questionario alimentare del paziente (RF_PZ_4), per
// quello informativo del tutore (RF_TT_8) e per RF_TT_5; cambiano ruolo, tipo e verifica di
// accesso (ProfiloCompilazione). Le route di src/app/api si limitano a riesportare questi handler. Un questionario inesistente,
// non inviato, di un altro destinatario o di un paziente non associato dà lo stesso 403, così la
// risposta non rivela se esiste (RNF_FUN_3). Dati sanitari: niente cache.
type ContestoQuestionario = { params: Promise<{ qid: string }> };
type ContestoPaziente = { params: Promise<{ id: string }> };

const INTESTAZIONI_NO_CACHE = { "Cache-Control": "no-store" };
const MESSAGGIO_ACCESSO_NEGATO = "Accesso negato: il questionario non è tra quelli a te destinati.";
const MESSAGGIO_PAZIENTE_NON_ASSOCIATO = "Accesso negato: il paziente non è associato al tuo profilo.";
const REGEX_ID = /^[a-f0-9]{24}$/i;

function risposta(corpo: object, status: number) {
  return Response.json(corpo, { status, headers: INTESTAZIONI_NO_CACHE });
}

const risposta403 = (messaggio = MESSAGGIO_ACCESSO_NEGATO) => risposta({ errore: messaggio }, 403);
const risposta409 = () => risposta({ errore: MESSAGGIO_GIA_COMPLETATO }, 409);
const risposta503 = () => risposta({ errore: "Servizio non disponibile, riprova più tardi." }, 503);

const tutoreAssociato = (pazienteId: string, tutoreId: string) =>
  Paziente.exists({ _id: pazienteId, tutori: tutoreId });

type ProfiloCompilazione = {
  ruolo: "TUTORE" | "PAZIENTE";
  tipi: readonly TipoQuestionario[];
  /** Verifica di accesso oltre all'essere destinatario. */
  puoAccedere: (questionario: QuestionarioDaCompilare, utenteId: string) => Promise<boolean>;
};

// Il tutore compila sia i questionari informativi (RF_TT_8) sia quelli alimentari (RF_TT_5)
// dei pazienti a lui ancora associati.
const PROFILO_TUTORE: ProfiloCompilazione = {
  ruolo: "TUTORE",
  tipi: ["QUESTIONARIO_INFORMATIVO", "QUESTIONARIO_ALIMENTARE"],
  puoAccedere: async (questionario, tutoreId) => Boolean(await tutoreAssociato(questionario.pazienteId, tutoreId)),
};

// Il paziente compila i questionari alimentari (RF_PZ_4) e informativi (RF_PZ_5) a lui destinati.
const PROFILO_PAZIENTE: ProfiloCompilazione = {
  ruolo: "PAZIENTE",
  tipi: ["QUESTIONARIO_ALIMENTARE", "QUESTIONARIO_INFORMATIVO"],
  puoAccedere: async (questionario, pazienteId) => questionario.pazienteId === pazienteId,
};

type AccessoQuestionario =
  | { risposta: Response }
  | { risposta?: undefined; questionario: QuestionarioDaCompilare; utenteId: string };

function creaControllerCompilazione(profilo: ProfiloCompilazione) {
  async function accediAlQuestionario(qid: string): Promise<AccessoQuestionario> {
    const { utente, risposta: rifiuto } = await richiediRuolo(profilo.ruolo);
    if (rifiuto) return { risposta: rifiuto };

    const utenteId = utente._id.toString();
    if (!REGEX_ID.test(qid)) return { risposta: risposta403() };

    await connectDB();
    const questionario = await leggiQuestionarioDestinatario(qid, utenteId, profilo.tipi);
    if (!questionario || !(await profilo.puoAccedere(questionario, utenteId))) {
      return { risposta: risposta403() };
    }
    return { questionario, utenteId };
  }

  /** GET: domande e ultima bozza decifrata (o risposte inviate, se già completato). */
  async function GETQuestionario(_request: Request, { params }: ContestoQuestionario) {
    try {
      const accesso = await accediAlQuestionario((await params).qid);
      if (accesso.risposta) return accesso.risposta;
      return risposta({ questionario: accesso.questionario }, 200);
    } catch {
      return risposta503();
    }
  }

  /** PUT bozza: formato delle risposte controllato, campi obbligatori ancora ammessi vuoti. */
  async function PUTBozza(request: Request, { params }: ContestoQuestionario) {
    try {
      const accesso = await accediAlQuestionario((await params).qid);
      if (accesso.risposta) return accesso.risposta;
      const { questionario, utenteId } = accesso;
      if (questionario.stato === "COMPLETATO") return risposta409();

      const esito = validaBozzaRisposte(questionario.domande, await request.json().catch(() => null));
      if (!esito.valido) return risposta({ errore: "Controlla i campi evidenziati.", campi: esito.errori }, 400);

      return (await salvaBozzaRisposte(questionario.id, utenteId, esito.risposte, profilo.tipi))
        ? risposta({ id: questionario.id, stato: "DA_COMPLETARE" }, 200)
        : risposta409();
    } catch {
      return risposta503();
    }
  }

  /** POST invio: campi obbligatori e formato; un secondo invio è rifiutato con 409 (flusso 6.a1). */
  async function POSTInvio(request: Request, { params }: ContestoQuestionario) {
    try {
      const accesso = await accediAlQuestionario((await params).qid);
      if (accesso.risposta) return accesso.risposta;
      const { questionario, utenteId } = accesso;
      if (questionario.stato === "COMPLETATO") return risposta409();

      const esito = validaRisposte(questionario.domande, await request.json().catch(() => null));
      if (!esito.valido) return risposta({ errore: "Controlla i campi evidenziati.", campi: esito.errori }, 400);

      return (await completaQuestionario(questionario.id, utenteId, esito.risposte, profilo.tipi))
        ? risposta({ id: questionario.id, stato: "COMPLETATO" }, 200)
        : risposta409();
    } catch {
      return risposta503();
    }
  }

  return { GETQuestionario, PUTBozza, POSTInvio };
}

/** Questionari informativo e alimentare compilati dal tutore (RF_TT_8, RF_TT_5). */
export const { GETQuestionario, PUTBozza, POSTInvio } = creaControllerCompilazione(PROFILO_TUTORE);

/** Questionari alimentare (RF_PZ_4) e informativo (RF_PZ_5) compilati dal paziente. */
export const {
  GETQuestionario: GETQuestionarioPaziente,
  PUTBozza: PUTBozzaPaziente,
  POSTInvio: POSTInvioPaziente,
} = creaControllerCompilazione(PROFILO_PAZIENTE);

function isTipoPaziente(valore: string): valore is TipoQuestionario {
  return (PROFILO_PAZIENTE.tipi as readonly string[]).includes(valore);
}

/** GET elenco del paziente: questionari alimentari (RF_PZ_4) e informativi (RF_PZ_5) da compilare. */
export async function GETQuestionariDaCompilarePaziente(request: Request) {
  try {
    const { utente, risposta: rifiuto } = await richiediRuolo("PAZIENTE");
    if (rifiuto) return rifiuto;

    const filtro = new URL(request.url).searchParams.get("tipo");
    if (filtro !== null && !isTipoPaziente(filtro)) {
      return risposta({ errore: "Tipo di questionario non valido." }, 400);
    }

    await connectDB();
    const pazienteId = utente._id.toString();
    const tipiRichiesti = filtro ? [filtro] : PROFILO_PAZIENTE.tipi;
    const questionari = await elencoQuestionariDestinatario(pazienteId, pazienteId, tipiRichiesti);
    return risposta({ questionari: questionari.filter((voce) => voce.stato === "DA_COMPLETARE") }, 200);
  } catch {
    return risposta503();
  }
}

function isTipoTutore(valore: string): valore is TipoQuestionario {
  return (PROFILO_TUTORE.tipi as readonly string[]).includes(valore);
}

/** GET elenco: questionari medici e alimentari inviati al tutore per il paziente (RF_TT_8, RF_TT_5). */
export async function GETElencoQuestionari(request: Request, { params }: ContestoPaziente) {
  try {
    const { utente, risposta: rifiuto } = await richiediRuolo("TUTORE");
    if (rifiuto) return rifiuto;

    const { id } = await params;
    if (!REGEX_ID.test(id)) return risposta403(MESSAGGIO_PAZIENTE_NON_ASSOCIATO);

    const filtro = new URL(request.url).searchParams.get("tipo");
    if (filtro !== null && !isTipoTutore(filtro)) {
      return risposta({ errore: "Tipo di questionario non valido." }, 400);
    }

    await connectDB();
    const tutoreId = utente._id.toString();
    if (!(await tutoreAssociato(id, tutoreId))) return risposta403(MESSAGGIO_PAZIENTE_NON_ASSOCIATO);

    const tipiRichiesti = filtro ? [filtro] : PROFILO_TUTORE.tipi;
    return risposta({ questionari: await elencoQuestionariDestinatario(tutoreId, id, tipiRichiesti) }, 200);
  } catch {
    return risposta503();
  }
}
