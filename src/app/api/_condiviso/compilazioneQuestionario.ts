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

// Controller della compilazione del questionario informativo da parte del tutore (RF_TT_8).
// Ogni richiesta verifica ruolo, destinatario e associazione con il paziente; un questionario
// inesistente, non inviato, di un altro destinatario o di un paziente non associato dà lo
// stesso 403, così la risposta non rivela se esiste (RNF_FUN_3). Dati sanitari: niente cache.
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

type AccessoQuestionario =
  | { risposta: Response }
  | { risposta?: undefined; questionario: QuestionarioDaCompilare; tutoreId: string };

async function accediAlQuestionario(qid: string): Promise<AccessoQuestionario> {
  const { utente, risposta: rifiuto } = await richiediRuolo("TUTORE");
  if (rifiuto) return { risposta: rifiuto };

  const tutoreId = utente._id.toString();
  if (!REGEX_ID.test(qid)) return { risposta: risposta403() };

  await connectDB();
  const questionario = await leggiQuestionarioDestinatario(qid, tutoreId);
  if (!questionario || !(await tutoreAssociato(questionario.pazienteId, tutoreId))) {
    return { risposta: risposta403() };
  }
  return { questionario, tutoreId };
}

/** GET: domande e ultima bozza decifrata (o risposte inviate, se già completato). */
export async function GETQuestionario(_request: Request, { params }: ContestoQuestionario) {
  try {
    const accesso = await accediAlQuestionario((await params).qid);
    if (accesso.risposta) return accesso.risposta;
    return risposta({ questionario: accesso.questionario }, 200);
  } catch {
    return risposta503();
  }
}

/** PUT bozza: formato delle risposte controllato, campi obbligatori ancora ammessi vuoti. */
export async function PUTBozza(request: Request, { params }: ContestoQuestionario) {
  try {
    const accesso = await accediAlQuestionario((await params).qid);
    if (accesso.risposta) return accesso.risposta;
    const { questionario, tutoreId } = accesso;
    if (questionario.stato === "COMPLETATO") return risposta409();

    const esito = validaBozzaRisposte(questionario.domande, await request.json().catch(() => null));
    if (!esito.valido) return risposta({ errore: "Controlla i campi evidenziati.", campi: esito.errori }, 400);

    return (await salvaBozzaRisposte(questionario.id, tutoreId, esito.risposte))
      ? risposta({ id: questionario.id, stato: "DA_COMPLETARE" }, 200)
      : risposta409();
  } catch {
    return risposta503();
  }
}

/** POST invio: campi obbligatori e formato; un secondo invio è rifiutato con 409 (flusso 6.a1). */
export async function POSTInvio(request: Request, { params }: ContestoQuestionario) {
  try {
    const accesso = await accediAlQuestionario((await params).qid);
    if (accesso.risposta) return accesso.risposta;
    const { questionario, tutoreId } = accesso;
    if (questionario.stato === "COMPLETATO") return risposta409();

    const esito = validaRisposte(questionario.domande, await request.json().catch(() => null));
    if (!esito.valido) return risposta({ errore: "Controlla i campi evidenziati.", campi: esito.errori }, 400);

    return (await completaQuestionario(questionario.id, tutoreId, esito.risposte))
      ? risposta({ id: questionario.id, stato: "COMPLETATO" }, 200)
      : risposta409();
  } catch {
    return risposta503();
  }
}

/** GET elenco: questionari informativi inviati al tutore per il paziente indicato. */
export async function GETElencoQuestionari(_request: Request, { params }: ContestoPaziente) {
  try {
    const { utente, risposta: rifiuto } = await richiediRuolo("TUTORE");
    if (rifiuto) return rifiuto;

    const { id } = await params;
    if (!REGEX_ID.test(id)) return risposta403(MESSAGGIO_PAZIENTE_NON_ASSOCIATO);

    await connectDB();
    const tutoreId = utente._id.toString();
    if (!(await tutoreAssociato(id, tutoreId))) return risposta403(MESSAGGIO_PAZIENTE_NON_ASSOCIATO);

    return risposta({ questionari: await elencoQuestionariDestinatario(tutoreId, id) }, 200);
  } catch {
    return risposta503();
  }
}
