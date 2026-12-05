import assert from "node:assert/strict";
import mongoose from "mongoose";
import { importaDaSrc } from "../helpers/risoluzione-ts.mjs";
import { UTENTI_SEED } from "../helpers/sessione.mjs";

// Dati fittizi aggiunti dai test dopo il reset, senza toccare il seed di sviluppo.
// Gli id usano l'intervallo 6650...09xx, che il seed non usa.

const { MEDICO, NUTRIZIONISTA, TUTORE } = UTENTI_SEED;

export const FIXTURE = {
  UTENTE_NON_PAZIENTE: { id: "665000000000000000000901", email: "nonpaziente@mindcompanion.test" },
  SECONDO_MEDICO: { id: "665000000000000000000902", email: "medico.secondo@mindcompanion.test" },
  SECONDO_NUTRIZIONISTA: { id: "665000000000000000000903", email: "nutrizionista.secondo@mindcompanion.test" },
  SECONDO_TUTORE: { id: "665000000000000000000904", email: "tutore.secondo@mindcompanion.test" },

  // Associati al medico del seed.
  PAZIENTE_SENZA_PIANO_STIMOLAZIONE: { id: "665000000000000000000910", email: "paz.senzastimolazione@mindcompanion.test" },
  PAZIENTE_PIANO_ATTIVO: { id: "665000000000000000000911", email: "paz.pianoattivo@mindcompanion.test" },
  PAZIENTE_PIANO_SOSPESO: { id: "665000000000000000000912", email: "paz.pianosospeso@mindcompanion.test" },

  // Associati al nutrizionista del seed.
  PAZIENTE_SENZA_PIANO_ALIMENTARE: { id: "665000000000000000000913", email: "paz.senzaalimentare@mindcompanion.test" },
  PAZIENTE_CON_PIANO_ALIMENTARE: { id: "665000000000000000000914", email: "paz.conalimentare@mindcompanion.test" },

  // Associato a medico, tutore del seed e secondo tutore: riceve i questionari informativi.
  PAZIENTE_QUESTIONARI_INFORMATIVI: { id: "665000000000000000000915", email: "paz.informativi@mindcompanion.test" },
  // Associato al nutrizionista, senza tutori: è lui il destinatario del questionario alimentare.
  PAZIENTE_QUESTIONARIO_ALIMENTARE: { id: "665000000000000000000916", email: "paz.alimentare@mindcompanion.test" },

  PIANO_ATTIVO: "665000000000000000000921",
  PIANO_SOSPESO: "665000000000000000000922",
  PIANO_ALIMENTARE: "665000000000000000000923",
  QUESTIONARIO_INFORMATIVO_DA_COMPLETARE: "665000000000000000000931",
  QUESTIONARIO_INFORMATIVO_COMPLETATO: "665000000000000000000932",
  QUESTIONARIO_ALIMENTARE_DA_COMPLETARE: "665000000000000000000933",
};

// Valori sanitari in chiaro, per verificare con verificaCampoCifrato che nel database non compaiano.
export const VALORI_IN_CHIARO = {
  alimento: "Fiocchi di avena fixture",
  porzione: "40 g fixture",
  raccomandazioniIdriche: "Bere 2 litri al giorno fixture",
  raccomandazioniNutrizionali: "Ridurre gli zuccheri fixture",
  rispostaInformativo: "Dorme sei ore per notte fixture",
};

const DOMANDE_INFORMATIVO = [
  { testo: "Quante ore dorme il paziente per notte?", obbligatoria: true },
  { testo: "Il paziente svolge attività fisica?", obbligatoria: false, opzioni: ["Sì", "No"] },
];

const DOMANDE_ALIMENTARE = [
  { testo: "Quanti pasti consumi al giorno?", obbligatoria: true },
  { testo: "Hai allergie o intolleranze alimentari?", obbligatoria: true, opzioni: ["Sì", "No"] },
];

const oid = (id) => new mongoose.Types.ObjectId(id);

function utente(dati, ruolo, codiceFiscale, extra = {}) {
  const [nome, cognome] = dati.email.split("@")[0].split(".");
  return {
    _id: oid(dati.id),
    nome: nome.charAt(0).toUpperCase() + nome.slice(1),
    cognome: cognome ? cognome.charAt(0).toUpperCase() + cognome.slice(1) : "Fixture",
    codiceFiscale,
    email: dati.email,
    dataNascita: new Date("1960-01-01T00:00:00Z"),
    passwordTemporanea: false,
    ruolo,
    ...extra,
  };
}

function paziente(dati, codiceFiscale, associazioni) {
  return utente(dati, "PAZIENTE", codiceFiscale, {
    livelloTesto: "NORMALE",
    medico: associazioni.medico ? oid(associazioni.medico) : null,
    nutrizionista: associazioni.nutrizionista ? oid(associazioni.nutrizionista) : null,
    tutori: (associazioni.tutori ?? []).map(oid),
  });
}

function utentiDiTest() {
  return [
    utente(FIXTURE.UTENTE_NON_PAZIENTE, "AMMINISTRATORE", "NNPZNT70A01H703A"),
    utente(FIXTURE.SECONDO_MEDICO, "MEDICO", "SCNMDC71A01H703B", {
      codiceMedico: "MED-0902",
      specializzazione: "Neurologia",
    }),
    utente(FIXTURE.SECONDO_NUTRIZIONISTA, "NUTRIZIONISTA", "SCNNTR72A01H703C"),
    utente(FIXTURE.SECONDO_TUTORE, "TUTORE", "SCNTTR73A01H703D"),
    paziente(FIXTURE.PAZIENTE_SENZA_PIANO_STIMOLAZIONE, "PZNSTM40A01H703E", { medico: MEDICO.id }),
    paziente(FIXTURE.PAZIENTE_PIANO_ATTIVO, "PZNTTV41A01H703F", { medico: MEDICO.id }),
    paziente(FIXTURE.PAZIENTE_PIANO_SOSPESO, "PZNSSP42A01H703G", { medico: MEDICO.id }),
    paziente(FIXTURE.PAZIENTE_SENZA_PIANO_ALIMENTARE, "PZNSLM43A01H703H", {
      nutrizionista: NUTRIZIONISTA.id,
    }),
    paziente(FIXTURE.PAZIENTE_CON_PIANO_ALIMENTARE, "PZNCLM44A01H703I", {
      nutrizionista: NUTRIZIONISTA.id,
    }),
    paziente(FIXTURE.PAZIENTE_QUESTIONARI_INFORMATIVI, "PZNNFR45A01H703L", {
      medico: MEDICO.id,
      tutori: [TUTORE.id, FIXTURE.SECONDO_TUTORE.id],
    }),
    paziente(FIXTURE.PAZIENTE_QUESTIONARIO_ALIMENTARE, "PZNLMN46A01H703M", {
      nutrizionista: NUTRIZIONISTA.id,
    }),
  ];
}

async function inserisciPiani() {
  const { PianoStimolazione } = await importaDaSrc("db/models/PianoStimolazione");
  const { PianoAlimentare } = await importaDaSrc("db/models/PianoAlimentare");

  await PianoStimolazione.create([
    { _id: FIXTURE.PIANO_ATTIVO, paziente: FIXTURE.PAZIENTE_PIANO_ATTIVO.id, stato: "ATTIVO", livelloDifficolta: 2, numeroEsercizi: 8 },
    { _id: FIXTURE.PIANO_SOSPESO, paziente: FIXTURE.PAZIENTE_PIANO_SOSPESO.id, stato: "SOSPESO", livelloDifficolta: 3, numeroEsercizi: 10 },
  ]);

  // I setter del model cifrano raccomandazioni, alimenti e porzioni (RNF_FUN_4).
  await PianoAlimentare.create({
    _id: FIXTURE.PIANO_ALIMENTARE,
    paziente: FIXTURE.PAZIENTE_CON_PIANO_ALIMENTARE.id,
    raccomandazioniIdriche: VALORI_IN_CHIARO.raccomandazioniIdriche,
    raccomandazioniNutrizionali: VALORI_IN_CHIARO.raccomandazioniNutrizionali,
    pasti: [
      {
        giorno: "LUNEDI",
        tipo: "COLAZIONE",
        alimenti: [VALORI_IN_CHIARO.alimento],
        porzioni: [VALORI_IN_CHIARO.porzione],
      },
    ],
  });
}

async function inserisciQuestionari() {
  const { Questionario } = await importaDaSrc("db/models/Questionario");
  const dataInvio = new Date("2026-11-20T09:00:00Z");

  await Questionario.create([
    {
      _id: FIXTURE.QUESTIONARIO_INFORMATIVO_DA_COMPLETARE,
      tipo: "QUESTIONARIO_INFORMATIVO",
      stato: "DA_COMPLETARE",
      domande: DOMANDE_INFORMATIVO,
      autore: MEDICO.id,
      paziente: FIXTURE.PAZIENTE_QUESTIONARI_INFORMATIVI.id,
      destinatari: [TUTORE.id, FIXTURE.SECONDO_TUTORE.id],
      dataInvio,
    },
    {
      _id: FIXTURE.QUESTIONARIO_INFORMATIVO_COMPLETATO,
      tipo: "QUESTIONARIO_INFORMATIVO",
      stato: "COMPLETATO",
      domande: DOMANDE_INFORMATIVO,
      // Il setter del model cifra le risposte (RNF_FUN_4).
      risposte: [VALORI_IN_CHIARO.rispostaInformativo, "Sì"],
      autore: MEDICO.id,
      paziente: FIXTURE.PAZIENTE_QUESTIONARI_INFORMATIVI.id,
      destinatari: [TUTORE.id, FIXTURE.SECONDO_TUTORE.id],
      dataInvio,
      dataCompletamento: new Date("2026-11-21T18:00:00Z"),
    },
    {
      _id: FIXTURE.QUESTIONARIO_ALIMENTARE_DA_COMPLETARE,
      tipo: "QUESTIONARIO_ALIMENTARE",
      stato: "DA_COMPLETARE",
      domande: DOMANDE_ALIMENTARE,
      autore: NUTRIZIONISTA.id,
      paziente: FIXTURE.PAZIENTE_QUESTIONARIO_ALIMENTARE.id,
      destinatari: [FIXTURE.PAZIENTE_QUESTIONARIO_ALIMENTARE.id],
      dataInvio,
    },
  ]);
}

/**
 * Inserisce tutti i dati di test nel database di `uri`, già resettato con il seed.
 * Gli utenti (dati anagrafici in chiaro) vanno in insert diretto con l'hash della password del
 * seed; piani e questionari passano dai model, così i dati sanitari arrivano cifrati.
 */
export async function inserisciDatiDiTest(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
  try {
    const utenti = mongoose.connection.db.collection("utenti");
    const seed = await utenti.findOne({ email: MEDICO.email });
    assert.ok(seed?.passwordHash, "Seed utenti non inizializzato correttamente");

    await utenti.insertMany(
      utentiDiTest().map((dati) => ({ ...dati, passwordHash: seed.passwordHash })),
    );
    await inserisciPiani();
    await inserisciQuestionari();
  } finally {
    // Solo la connessione di default: mongoose.disconnect() chiuderebbe anche quella del test.
    await mongoose.connection.close();
  }
}
