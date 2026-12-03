import { connectDB } from "@/db/connect";
import { Medico } from "@/db/models/Medico";
import { Paziente } from "@/db/models/Paziente";
import { cercaUtenti, Utente } from "@/db/models/Utente";
import { calcolaHashPassword, generaPasswordTemporanea } from "@/db/password";
import { richiediRuolo } from "@/lib/autorizzazione";
import {
  validaNuovoUtente,
  type ErroriCampi,
  type NuovoUtente,
} from "@/lib/validazioneNuovoUtente";
import { validaRicercaUtenti } from "@/lib/validazioneRicercaUtenti";

const MESSAGGIO_DUPLICATO =
  "Esiste già un utente con questa e-mail o con questo codice fiscale.";
const INTESTAZIONI_NO_CACHE = { "Cache-Control": "no-store" };

/** Indica quali campi univoci sono già usati da un altro utente. */
async function trovaDuplicati(
  email: string,
  codiceFiscale: string,
): Promise<ErroriCampi | null> {
  const esistente = await Utente.findOne({
    $or: [{ email }, { codiceFiscale }],
  })
    .select("email codiceFiscale")
    .lean();
  if (!esistente) return null;

  const errori: ErroriCampi = {};
  if (esistente.email === email) errori.email = "E-mail già registrata.";
  if (esistente.codiceFiscale === codiceFiscale)
    errori.codiceFiscale = "Codice fiscale già registrato.";
  return errori;
}

/** Salva l'utente con il model del suo ruolo: Medico e Paziente hanno campi propri. */
async function salvaUtente(valori: NuovoUtente, password: string) {
  const { codiceMedico, specializzazione, ...anagrafica } = valori;
  const documento = {
    ...anagrafica,
    passwordHash: await calcolaHashPassword(password),
    passwordTemporanea: true,
  };

  if (valori.ruolo === "MEDICO")
    return Medico.create({ ...documento, codiceMedico, specializzazione });
  if (valori.ruolo === "PAZIENTE") return Paziente.create(documento);
  // Tutore, Nutrizionista e Amministratore non hanno un discriminator: Utente.create() con
  // ruolo "TUTORE" cerca il discriminator e fallisce. new Utente() salva nel model base.
  return new Utente(documento).save();
}

// Due inserimenti quasi contemporanei possono superare trovaDuplicati: l'indice univoco li blocca.
function isChiaveDuplicata(errore: unknown): boolean {
  return (
    typeof errore === "object" &&
    errore !== null &&
    "code" in errore &&
    errore.code === 11000
  );
}

// VisualizzaElencoUtentiControl (RF_AD_7): solo l'amministratore consulta l'elenco utenti
// filtrabile per testo anagrafico (`search`) e ruolo (`role`), con soli campi anagrafici
// ed escludendo sé stesso dall'elenco.
export async function GET(request: Request) {
  const { utente, risposta } = await richiediRuolo("AMMINISTRATORE");
  if (risposta) return risposta;

  const { searchParams } = new URL(request.url);
  const esito = validaRicercaUtenti(searchParams);
  if (!esito.valido) {
    return Response.json(
      { errore: esito.errore },
      { status: 400, headers: INTESTAZIONI_NO_CACHE },
    );
  }

  try {
    await connectDB();
    const utenti = await cercaUtenti(esito.filtro, utente._id.toString());
    return Response.json({ utenti }, { headers: INTESTAZIONI_NO_CACHE });
  } catch {
    return Response.json(
      { errore: "Servizio non disponibile, riprova più tardi." },
      { status: 503, headers: INTESTAZIONI_NO_CACHE },
    );
  }
}

// InserisciUtenteControl (RF_AD_1): solo l'amministratore registra nuovi utenti (RNF_FUN_3).
// La password temporanea è generata qui e restituita una sola volta, per l'esportazione
// delle credenziali (RF_AD_12); nel database resta solo il suo hash.
export async function POST(request: Request) {
  const { risposta } = await richiediRuolo("AMMINISTRATORE");
  if (risposta) return risposta;

  const esito = validaNuovoUtente(await request.json().catch(() => null));
  if (!esito.valido) {
    return Response.json(
      { errore: "Controlla i campi evidenziati.", campi: esito.errori },
      { status: 400 },
    );
  }

  try {
    await connectDB();
    const duplicati = await trovaDuplicati(
      esito.valori.email,
      esito.valori.codiceFiscale,
    );
    if (duplicati) {
      return Response.json(
        { errore: MESSAGGIO_DUPLICATO, campi: duplicati },
        { status: 409 },
      );
    }

    const passwordTemporanea = generaPasswordTemporanea();
    const utente = await salvaUtente(esito.valori, passwordTemporanea);
    return Response.json(
      { id: utente._id.toString(), email: utente.email, passwordTemporanea },
      // no-store: la risposta contiene la password in chiaro e non va salvata in cache.
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (errore) {
    if (isChiaveDuplicata(errore)) {
      return Response.json({ errore: MESSAGGIO_DUPLICATO }, { status: 409 });
    }
    return Response.json(
      { errore: "Servizio non disponibile, riprova più tardi." },
      { status: 503 },
    );
  }
}
