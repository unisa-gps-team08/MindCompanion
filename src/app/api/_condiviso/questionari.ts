import { connectDB } from "@/db/connect";
import {
  trovaPazienteAssociato,
  type CampoAssociazionePaziente,
} from "@/db/models/Paziente";
import {
  creaQuestionario,
  elencoQuestionari,
  esisteQuestionario,
  getRisposte,
  invia,
} from "@/db/models/Questionario";
import type { Ruolo } from "@/db/models/Utente";
import { richiediRuolo } from "@/lib/autorizzazione";
import type {
  DestinatarioQuestionario,
  TipoQuestionario,
} from "@/lib/questionario";
import type { PazienteAssociato } from "@/lib/validazioneRicercaPazienti";
import { validaQuestionario } from "@/lib/validazioneQuestionario";

// Controller condiviso da CreaQuestionarioInformativo/InviaQuestionarioInformativo (RF_MD_7,
// RF_MD_9) e dal questionario alimentare (RF_NT_3): cambiano ruolo, campo di associazione del
// paziente (RF_AD_8) e tipo del questionario.
type ConfigurazioneQuestionari = {
  ruolo: Ruolo;
  campo: CampoAssociazionePaziente;
  tipo: TipoQuestionario;
};
type ContestoPaziente = { params: Promise<{ id: string }> };
type ContestoQuestionario = { params: Promise<{ id: string; qid: string }> };

const INTESTAZIONI_NO_CACHE = { "Cache-Control": "no-store" };
// Stesso 403 per paziente inesistente o non associato: la risposta non rivela se esiste.
const MESSAGGIO_NON_ASSOCIATO =
  "Accesso negato: il paziente non è associato al tuo profilo.";
const REGEX_ID = /^[a-f0-9]{24}$/i;

function risposta(corpo: object, status: number) {
  return Response.json(corpo, { status, headers: INTESTAZIONI_NO_CACHE });
}

const risposta403 = () => risposta({ errore: MESSAGGIO_NON_ASSOCIATO }, 403);
const risposta503 = () =>
  risposta({ errore: "Servizio non disponibile, riprova più tardi." }, 503);

type AccessoPaziente =
  | { risposta: Response }
  | { risposta?: undefined; paziente: PazienteAssociato; autoreId: string };

// Ruolo, formato dell'id e associazione con il paziente, prima di ogni operazione.
async function accediAlPaziente(
  config: ConfigurazioneQuestionari,
  id: string,
): Promise<AccessoPaziente> {
  const { utente, risposta: rifiuto } = await richiediRuolo(config.ruolo);
  if (rifiuto) return { risposta: rifiuto };
  if (!REGEX_ID.test(id)) return { risposta: risposta403() };

  await connectDB();
  const paziente = await trovaPazienteAssociato(
    config.campo,
    utente._id.toString(),
    id,
  );
  return paziente
    ? { paziente, autoreId: utente._id.toString() }
    : { risposta: risposta403() };
}

/** I tutori associati o, se non ce ne sono, il paziente stesso (RF_MD_9, RF_NT_3). */
function destinatariPossibili(
  paziente: PazienteAssociato,
): DestinatarioQuestionario[] {
  if (paziente.tutori.length > 0) {
    return paziente.tutori.map((tutore) => ({
      id: tutore.id,
      nome: tutore.nome,
      cognome: tutore.cognome,
      ruolo: "TUTORE",
    }));
  }
  return [
    {
      id: paziente.id,
      nome: paziente.nome,
      cognome: paziente.cognome,
      ruolo: "PAZIENTE",
    },
  ];
}

/** GET: questionari del paziente con stato e date, senza risposte, e destinatari possibili. */
export function creaElencoQuestionariGET(config: ConfigurazioneQuestionari) {
  return async function GET(_request: Request, { params }: ContestoPaziente) {
    try {
      const accesso = await accediAlPaziente(config, (await params).id);
      if (accesso.risposta) return accesso.risposta;
      const questionari = await elencoQuestionari(
        accesso.paziente.id,
        config.tipo,
      );
      return risposta(
        { questionari, destinatari: destinatariPossibili(accesso.paziente) },
        200,
      );
    } catch {
      return risposta503();
    }
  };
}

/**
 * GET delle risposte (VisualizzaRisposteQuestionarioControl, RF_MD_8; riusabile per RF_NT_2):
 * solo per un questionario COMPLETATO. Per uno ancora da completare risponde 409 senza alcun
 * dato, così la bozza resta visibile solo a chi compila.
 */
export function creaRisposteQuestionarioGET(config: ConfigurazioneQuestionari) {
  return async function GET(
    _request: Request,
    { params }: ContestoQuestionario,
  ) {
    try {
      const { id, qid } = await params;
      const accesso = await accediAlPaziente(config, id);
      if (accesso.risposta) return accesso.risposta;
      if (!REGEX_ID.test(qid))
        return risposta({ errore: "Questionario non trovato." }, 404);

      const risposte = await getRisposte(qid, id, config.tipo);
      if (risposte) return risposta(risposte, 200);
      return (await esisteQuestionario(qid, id, config.tipo))
        ? risposta(
            { errore: "Il questionario non è ancora stato completato." },
            409,
          )
        : risposta({ errore: "Questionario non trovato." }, 404);
    } catch {
      return risposta503();
    }
  };
}

/** POST: crea il questionario in stato CREATO dopo aver validato le domande lato server. */
export function creaQuestionarioPOST(config: ConfigurazioneQuestionari) {
  return async function POST(request: Request, { params }: ContestoPaziente) {
    try {
      const accesso = await accediAlPaziente(config, (await params).id);
      if (accesso.risposta) return accesso.risposta;

      const esito = validaQuestionario(await request.json().catch(() => null));
      if (!esito.valido)
        return risposta(
          { errore: "Controlla i campi evidenziati.", campi: esito.errori },
          400,
        );

      const id = await creaQuestionario(
        config.tipo,
        accesso.autoreId,
        accesso.paziente.id,
        esito.valori.domande,
      );
      return risposta({ id }, 201);
    } catch {
      return risposta503();
    }
  };
}

function leggiDestinatario(dati: unknown): string | null {
  if (typeof dati !== "object" || dati === null || !("destinatario" in dati))
    return null;
  return typeof dati.destinatario === "string" ? dati.destinatario : null;
}

/**
 * POST di invio: il destinatario deve essere tra quelli possibili, calcolati al momento
 * dell'invio. Un questionario già inviato non si invia di nuovo (statechart).
 */
export function creaInvioQuestionarioPOST(config: ConfigurazioneQuestionari) {
  return async function POST(
    request: Request,
    { params }: ContestoQuestionario,
  ) {
    try {
      const { id, qid } = await params;
      const accesso = await accediAlPaziente(config, id);
      if (accesso.risposta) return accesso.risposta;
      if (!REGEX_ID.test(qid))
        return risposta({ errore: "Questionario non trovato." }, 404);

      const destinatario = leggiDestinatario(
        await request.json().catch(() => null),
      );
      const scelto = destinatariPossibili(accesso.paziente).find(
        (possibile) => possibile.id === destinatario,
      );
      if (!scelto) {
        const errore =
          accesso.paziente.tutori.length > 0
            ? "Scegli un tutore associato al paziente."
            : "Il paziente non ha tutori: il questionario va inviato al paziente.";
        return risposta({ errore, campi: { destinatario: errore } }, 400);
      }

      if (await invia(qid, id, config.tipo, [scelto.id])) {
        return risposta({ id: qid, stato: "DA_COMPLETARE" }, 200);
      }
      return (await esisteQuestionario(qid, id, config.tipo))
        ? risposta(
            {
              errore:
                "Il questionario è già stato inviato e non si può inviare di nuovo.",
            },
            409,
          )
        : risposta({ errore: "Questionario non trovato." }, 404);
    } catch {
      return risposta503();
    }
  };
}
