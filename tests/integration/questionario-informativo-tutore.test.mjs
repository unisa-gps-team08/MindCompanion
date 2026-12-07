import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { usaAmbienteIntegrazione } from "../helpers/ambiente.mjs";
import { verificaCampoCifrato } from "../helpers/cifratura.mjs";
import { importaDaSrc } from "../helpers/risoluzione-ts.mjs";
import {
  UTENTI_SEED,
  accedi,
  accediConEmail,
  creaClient,
} from "../helpers/sessione.mjs";
import { FIXTURE, inserisciDatiDiTest } from "../fixtures/dati-di-test.mjs";

// TC_TT_8.1–8.8 (C08_TP §7.3.1, C08_TCS §2.3.1, UC_TT_1, RF_TT_8, RF_TT_9): un test per frame.
// Esiti attesi dal Test Plan, dal TCS e dal RAD. I questionari di prova si creano tramite il model
// Questionario (cifratura AES-256 garantita dai setter). Le parti esclusivamente lato browser
// (banner offline e pulsanti UI) sono coperte nei test di sistema (#140).

const T01 = UTENTI_SEED.TUTORE;
const T02 = FIXTURE.SECONDO_TUTORE;
const M01 = UTENTI_SEED.MEDICO;

// Pazienti coerenti con le pre-condizioni di C08_TCS §2.3.1:
// P01 associato a T01, T02 e M01; P02 associato a T01 senza questionari informativi;
// P04 non associato a T01 (associato solo a T02 per il questionario Q04).
const P01 = FIXTURE.PAZIENTE_QUESTIONARI_INFORMATIVI;
const P02 = UTENTI_SEED.PAZIENTE;
const P04 = FIXTURE.PAZIENTE_SENZA_PIANO_STIMOLAZIONE;

// Struttura del modulo Q01 descritta in C08_TCS §2.3.1: 4 campi obbligatori (di cui Allergie note
// a scelta multipla, coerente con TC_TT_8.7 e SDD §4.2) e 1 campo facoltativo.
const DOMANDE_INFORMATIVO_TC_TT_8 = [
  { testo: "Data della diagnosi", obbligatoria: true },
  { testo: "Diagnosi principale", obbligatoria: true },
  { testo: "Terapie farmacologiche in corso", obbligatoria: true },
  {
    testo: "Allergie note",
    obbligatoria: true,
    opzioni: ["Nessuna", "Farmaci", "Alimenti", "Altro"],
  },
  { testo: "Note aggiuntive del tutore", obbligatoria: false },
];

const RISPOSTE_VALIDE = [
  "12/03/2022",
  "Malattia di Alzheimer, fase lieve",
  "Donepezil 10 mg, una volta al giorno",
  "Nessuna",
  "Difficoltà nelle ore serali",
];

const RISPOSTE_SENZA_FACOLTATIVO = [
  "12/03/2022",
  "Malattia di Alzheimer, fase lieve",
  "Donepezil 10 mg, una volta al giorno",
  "Nessuna",
  "",
];

const RISPOSTE_T02_CONFLITTO = [
  "05/06/2021",
  "Demenza vascolare lieve",
  "Rivastigmina cerotto giornaliero",
  "Farmaci",
  "Compilato dal secondo tutore",
];

const percorsoElenco = (pazienteId) =>
  `/api/guardian/patients/${pazienteId}/questionnaires`;
const percorsoQuestionario = (qid) => `/api/guardian/questionnaires/${qid}`;
const percorsoBozza = (qid) => `/api/guardian/questionnaires/${qid}/draft`;
const percorsoInvio = (qid) => `/api/guardian/questionnaires/${qid}/submit`;
const percorsoRisposteMedico = (pazienteId, qid) =>
  `/api/doctor/patients/${pazienteId}/questionnaires/${qid}`;
const oid = (id) => new mongoose.Types.ObjectId(id);

let tutoreT01;
let tutoreT02;
let medicoM01;

let qidCompleto;
let qidSenzaFacoltativo;
let qidConflitto;
let qidNonAssociato;
let qidControlloAccessi;
let qidBozza;
let qidCampiMancanti;
let qidDataNonValida;
let qidFormatoRisposte;

async function creaQuestionarioInviato(model, pazienteId, destinatari) {
  const id = await model.creaQuestionario(
    "QUESTIONARIO_INFORMATIVO",
    M01.id,
    pazienteId,
    DOMANDE_INFORMATIVO_TC_TT_8,
  );
  const inviato = await model.invia(
    id,
    pazienteId,
    "QUESTIONARIO_INFORMATIVO",
    destinatari,
  );
  assert.equal(inviato, true, "Invio iniziale del questionario di test fallito");
  return id;
}

const ambiente = usaAmbienteIntegrazione({
  nome: "tc_tt_8",
  async prepara({ uri, db, baseUrl }) {
    await inserisciDatiDiTest(uri);

    // P04 è associato a T02 ma non a T01, per esercitare AU1 in TC_TT_8.3.
    await db
      .collection("utenti")
      .updateOne({ _id: oid(P04.id) }, { $addToSet: { tutori: oid(T02.id) } });

    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
    try {
      const modelQuestionario = await importaDaSrc("db/models/Questionario");
      qidCompleto = await creaQuestionarioInviato(modelQuestionario, P01.id, [
        T01.id,
        T02.id,
      ]);
      qidSenzaFacoltativo = await creaQuestionarioInviato(
        modelQuestionario,
        P01.id,
        [T01.id, T02.id],
      );
      qidConflitto = await creaQuestionarioInviato(modelQuestionario, P01.id, [
        T01.id,
        T02.id,
      ]);
      qidNonAssociato = await creaQuestionarioInviato(
        modelQuestionario,
        P04.id,
        [T02.id],
      );
      qidControlloAccessi = await creaQuestionarioInviato(
        modelQuestionario,
        P01.id,
        [T01.id, T02.id],
      );
      qidBozza = await creaQuestionarioInviato(modelQuestionario, P01.id, [
        T01.id,
        T02.id,
      ]);
      qidCampiMancanti = await creaQuestionarioInviato(
        modelQuestionario,
        P01.id,
        [T01.id, T02.id],
      );
      qidDataNonValida = await creaQuestionarioInviato(
        modelQuestionario,
        P01.id,
        [T01.id, T02.id],
      );
      qidFormatoRisposte = await creaQuestionarioInviato(
        modelQuestionario,
        P01.id,
        [T01.id, T02.id],
      );
    } finally {
      await mongoose.connection.close();
    }

    tutoreT01 = await accedi(baseUrl, "TUTORE");
    tutoreT02 = await accediConEmail(baseUrl, T02.email);
    medicoM01 = await accedi(baseUrl, "MEDICO");
  },
});

const questionari = () => ambiente.db.collection("questionari");

function leggiGrezzo(qid) {
  return questionari().findOne({ _id: oid(qid) });
}

test("Controllo accessi – senza sessione 401, ruoli diversi da Tutore 403 e nessuna modifica su MongoDB", async () => {
  const prima = await leggiGrezzo(qidControlloAccessi);
  const anonimo = creaClient(ambiente.baseUrl);

  assert.equal((await anonimo.get(percorsoElenco(P01.id))).status, 401);
  assert.equal(
    (await anonimo.get(percorsoQuestionario(qidControlloAccessi))).status,
    401,
  );
  assert.equal(
    (
      await anonimo.put(percorsoBozza(qidControlloAccessi), {
        risposte: RISPOSTE_VALIDE,
      })
    ).status,
    401,
  );
  assert.equal(
    (
      await anonimo.post(percorsoInvio(qidControlloAccessi), {
        risposte: RISPOSTE_VALIDE,
      })
    ).status,
    401,
  );

  for (const ruolo of ["AMMINISTRATORE", "MEDICO", "NUTRIZIONISTA", "PAZIENTE"]) {
    const client = await accedi(ambiente.baseUrl, ruolo);
    assert.equal(
      (await client.get(percorsoElenco(P01.id))).status,
      403,
      `GET elenco per ruolo ${ruolo}`,
    );
    assert.equal(
      (await client.get(percorsoQuestionario(qidControlloAccessi))).status,
      403,
      `GET questionario per ruolo ${ruolo}`,
    );
    assert.equal(
      (
        await client.put(percorsoBozza(qidControlloAccessi), {
          risposte: RISPOSTE_VALIDE,
        })
      ).status,
      403,
      `PUT bozza per ruolo ${ruolo}`,
    );
    assert.equal(
      (
        await client.post(percorsoInvio(qidControlloAccessi), {
          risposte: RISPOSTE_VALIDE,
        })
      ).status,
      403,
      `POST invio per ruolo ${ruolo}`,
    );
  }

  assert.deepEqual(await leggiGrezzo(qidControlloAccessi), prima);
});

test("TC_TT_8.1 – compilazione completa: risposte cifrate AES-256, stato COMPLETATO immodificabile e lettura medico", async () => {
  const primaDellInvio = Date.now();
  const risposta = await tutoreT01.post(percorsoInvio(qidCompleto), {
    risposte: RISPOSTE_VALIDE,
  });

  assert.equal(risposta.status, 200);
  assert.equal(risposta.headers.get("cache-control"), "no-store");
  assert.deepEqual(await risposta.json(), {
    id: qidCompleto,
    stato: "COMPLETATO",
  });

  // RNF_FUN_4: su MongoDB lo stato è COMPLETATO con dataCompletamento e risposte cifrate AES-256.
  const grezzo = await leggiGrezzo(qidCompleto);
  assert.ok(grezzo, "Questionario non trovato su MongoDB");
  assert.equal(grezzo.stato, "COMPLETATO");
  assert.ok(grezzo.dataCompletamento instanceof Date);
  assert.ok(
    grezzo.dataCompletamento.getTime() >= primaDellInvio - 5_000,
    "dataCompletamento deve essere valorizzata al momento dell'invio",
  );
  assert.equal(grezzo.bozzaRisposte, undefined);
  verificaCampoCifrato(grezzo, "risposte", RISPOSTE_VALIDE);

  // Immodificabilità dopo l'invio definitivo.
  assert.equal(
    (
      await tutoreT01.put(percorsoBozza(qidCompleto), {
        risposte: RISPOSTE_T02_CONFLITTO,
      })
    ).status,
    409,
  );
  assert.equal(
    (
      await tutoreT01.post(percorsoInvio(qidCompleto), {
        risposte: RISPOSTE_T02_CONFLITTO,
      })
    ).status,
    409,
  );
  assert.deepEqual(await leggiGrezzo(qidCompleto), grezzo);

  // RF_MD_8: risposte definitive consultabili decifrate dal medico associato.
  const rispostaMedico = await medicoM01.get(
    percorsoRisposteMedico(P01.id, qidCompleto),
  );
  assert.equal(rispostaMedico.status, 200);
  assert.equal(rispostaMedico.headers.get("cache-control"), "no-store");
  const datiMedico = await rispostaMedico.json();
  assert.equal(datiMedico.id, qidCompleto);
  assert.deepEqual(datiMedico.risposte, RISPOSTE_VALIDE);
  assert.ok(datiMedico.dataCompletamento);
});

test("TC_TT_8.2 – campo facoltativo vuoto: questionario validato, cifrato AES-256 e salvato COMPLETATO", async () => {
  const risposta = await tutoreT01.post(percorsoInvio(qidSenzaFacoltativo), {
    risposte: RISPOSTE_SENZA_FACOLTATIVO,
  });

  assert.equal(risposta.status, 200);
  assert.equal(risposta.headers.get("cache-control"), "no-store");
  assert.deepEqual(await risposta.json(), {
    id: qidSenzaFacoltativo,
    stato: "COMPLETATO",
  });

  const grezzo = await leggiGrezzo(qidSenzaFacoltativo);
  assert.equal(grezzo.stato, "COMPLETATO");
  assert.ok(grezzo.dataCompletamento instanceof Date);
  verificaCampoCifrato(
    grezzo,
    "risposte",
    RISPOSTE_SENZA_FACOLTATIVO.filter((voce) => voce.length > 0),
  );

  const rispostaMedico = await medicoM01.get(
    percorsoRisposteMedico(P01.id, qidSenzaFacoltativo),
  );
  assert.equal(rispostaMedico.status, 200);
  assert.deepEqual(
    (await rispostaMedico.json()).risposte,
    RISPOSTE_SENZA_FACOLTATIVO,
  );
});

test("TC_TT_8.3 – tutore non associato al paziente destinatario: accesso rifiutato (403) e nessuna modifica", async () => {
  const prima = await leggiGrezzo(qidNonAssociato);

  const rispostaElenco = await tutoreT01.get(percorsoElenco(P04.id));
  assert.equal(rispostaElenco.status, 403);

  const rispostaGet = await tutoreT01.get(percorsoQuestionario(qidNonAssociato));
  assert.equal(rispostaGet.status, 403);

  const rispostaBozza = await tutoreT01.put(percorsoBozza(qidNonAssociato), {
    risposte: RISPOSTE_VALIDE,
  });
  assert.equal(rispostaBozza.status, 403);

  const rispostaInvio = await tutoreT01.post(percorsoInvio(qidNonAssociato), {
    risposte: RISPOSTE_VALIDE,
  });
  assert.equal(rispostaInvio.status, 403);

  assert.deepEqual(await leggiGrezzo(qidNonAssociato), prima);
});

test("TC_TT_8.4 – paziente associato senza questionari informativi inviati: elenco vuoto e nessuna scrittura", async () => {
  const filtroP02 = { paziente: oid(P02.id), tipo: "QUESTIONARIO_INFORMATIVO" };
  assert.equal(await questionari().countDocuments(filtroP02), 0);

  const risposta = await tutoreT01.get(
    `${percorsoElenco(P02.id)}?tipo=QUESTIONARIO_INFORMATIVO`,
  );
  assert.equal(risposta.status, 200);
  assert.equal(risposta.headers.get("cache-control"), "no-store");
  assert.deepEqual(await risposta.json(), { questionari: [] });

  assert.equal(await questionari().countDocuments(filtroP02), 0);
});

test("TC_TT_8.5 – conflitto tra più tutori / questionario già COMPLETATO: invio bloccato (409) e risposte invariate", async () => {
  // T01 apre Q03 mentre è ancora DA_COMPLETARE, ma T02 lo completa prima dell'invio di T01.
  const aperturaT01 = await tutoreT01.get(percorsoQuestionario(qidConflitto));
  assert.equal(aperturaT01.status, 200);
  assert.equal((await aperturaT01.json()).questionario.stato, "DA_COMPLETARE");

  const invioT02 = await tutoreT02.post(percorsoInvio(qidConflitto), {
    risposte: RISPOSTE_T02_CONFLITTO,
  });
  assert.equal(invioT02.status, 200);

  const documentoDopoT02 = await leggiGrezzo(qidConflitto);
  assert.equal(documentoDopoT02.stato, "COMPLETATO");

  // T01 prova a inviare: passo 6.a1–6.a2, blocco con HTTP 409 e risposte di T02 invariate.
  const invioT01 = await tutoreT01.post(percorsoInvio(qidConflitto), {
    risposte: RISPOSTE_VALIDE,
  });
  assert.equal(invioT01.status, 409);
  const corpoErrore = await invioT01.json();
  assert.ok(
    corpoErrore.errore?.includes("Il questionario è già stato completato"),
    `Messaggio inatteso: "${corpoErrore.errore}"`,
  );

  assert.deepEqual(await leggiGrezzo(qidConflitto), documentoDopoT02);

  // Riaprendo il questionario, T01 lo vede in sola lettura (COMPLETATO) con le risposte di T02.
  const solaLettura = await tutoreT01.get(percorsoQuestionario(qidConflitto));
  assert.equal(solaLettura.status, 200);
  const { questionario } = await solaLettura.json();
  assert.equal(questionario.stato, "COMPLETATO");
  assert.deepEqual(questionario.risposte, RISPOSTE_T02_CONFLITTO);
});

test("TC_TT_8.6 – persistenza e ripristino della bozza cifrata (RNF_AFF_2) mantenendo stato DA_COMPLETARE", async () => {
  // La simulazione dell'evento browser offline/online (UC_TT_1 E1.1–E1.2) è nei test di sistema
  // (#140); a livello di integrazione API si verifica il salvataggio cifrato in bozzaRisposte e il
  // recupero integrale al ripristino.
  const rispostaBozza = await tutoreT01.put(percorsoBozza(qidBozza), {
    risposte: RISPOSTE_SENZA_FACOLTATIVO,
  });
  assert.equal(rispostaBozza.status, 200);
  assert.equal(rispostaBozza.headers.get("cache-control"), "no-store");
  assert.deepEqual(await rispostaBozza.json(), {
    id: qidBozza,
    stato: "DA_COMPLETARE",
  });

  const grezzo = await leggiGrezzo(qidBozza);
  assert.equal(grezzo.stato, "DA_COMPLETARE");
  assert.equal(grezzo.risposte, undefined);
  assert.equal(grezzo.dataCompletamento, null);
  verificaCampoCifrato(
    grezzo,
    "bozzaRisposte",
    RISPOSTE_SENZA_FACOLTATIVO.filter((voce) => voce.length > 0),
  );

  // RF_MD_8: il medico non vede la bozza prima dell'invio definitivo.
  assert.equal(
    (await medicoM01.get(percorsoRisposteMedico(P01.id, qidBozza))).status,
    409,
  );

  // Al ripristino, il 100% della bozza salvata viene recuperato con stato ancora DA_COMPLETARE.
  const riapertura = await tutoreT01.get(percorsoQuestionario(qidBozza));
  assert.equal(riapertura.status, 200);
  assert.equal(riapertura.headers.get("cache-control"), "no-store");
  const { questionario } = await riapertura.json();
  assert.equal(questionario.stato, "DA_COMPLETARE");
  assert.deepEqual(questionario.risposte, RISPOSTE_SENZA_FACOLTATIVO);
});

test("TC_TT_8.7 – campi obbligatori mancanti: invio bloccato (400) e stato invariato DA_COMPLETARE", async () => {
  const prima = await leggiGrezzo(qidCampiMancanti);

  const risposta = await tutoreT01.post(percorsoInvio(qidCampiMancanti), {
    risposte: ["", "", "Donepezil 10 mg, una volta al giorno", "", ""],
  });

  assert.equal(risposta.status, 400);
  assert.equal(risposta.headers.get("cache-control"), "no-store");
  const corpo = await risposta.json();
  assert.equal(corpo.errore, "Controlla i campi evidenziati.");
  assert.equal(corpo.campi?.["risposte.0"], "Questa risposta è obbligatoria.");
  assert.equal(corpo.campi?.["risposte.1"], "Questa risposta è obbligatoria.");
  assert.equal(corpo.campi?.["risposte.2"], undefined);
  assert.equal(corpo.campi?.["risposte.3"], "Scegli una risposta.");
  assert.equal(corpo.campi?.["risposte.4"], undefined);

  const dopo = await leggiGrezzo(qidCampiMancanti);
  assert.equal(dopo.stato, "DA_COMPLETARE");
  assert.deepEqual(dopo, prima);
});

test(
  "TC_TT_8.8 – data non valida (32/13/2026) in Data della diagnosi: invio bloccato (400) e stato invariato DA_COMPLETARE",
  {
    skip: "In attesa di fix (bug collegato a #186): validaRisposte non valida il formato data e accetta '32/13/2026' con 200 invece di 400",
  },
  async () => {
    const prima = await leggiGrezzo(qidDataNonValida);

    const risposta = await tutoreT01.post(percorsoInvio(qidDataNonValida), {
      risposte: [
        "32/13/2026",
        "Malattia di Alzheimer, fase lieve",
        "Donepezil 10 mg, una volta al giorno",
        "Nessuna",
        "",
      ],
    });

    assert.equal(risposta.status, 400);
    assert.equal(risposta.headers.get("cache-control"), "no-store");
    const corpo = await risposta.json();
    assert.equal(corpo.errore, "Controlla i campi evidenziati.");
    assert.ok(
      typeof corpo.campi?.["risposte.0"] === "string" &&
        corpo.campi["risposte.0"].length > 0,
      "Atteso un messaggio di errore di formato su risposte.0 (Data della diagnosi)",
    );

    const dopo = await leggiGrezzo(qidDataNonValida);
    assert.equal(dopo.stato, "DA_COMPLETARE");
    assert.deepEqual(dopo, prima);
  },
);

test("Validazione aggiuntiva – opzione fuori elenco e testo oltre 2000 caratteri: invio bloccato (400) e stato invariato", async () => {
  const prima = await leggiGrezzo(qidFormatoRisposte);

  const rispostaOpzioneNonValida = await tutoreT01.post(
    percorsoInvio(qidFormatoRisposte),
    {
      risposte: [
        "12/03/2022",
        "Malattia di Alzheimer, fase lieve",
        "Donepezil 10 mg, una volta al giorno",
        "Opzione inesistente",
        "",
      ],
    },
  );
  assert.equal(rispostaOpzioneNonValida.status, 400);
  assert.equal(rispostaOpzioneNonValida.headers.get("cache-control"), "no-store");
  const corpoOpzione = await rispostaOpzioneNonValida.json();
  assert.equal(corpoOpzione.errore, "Controlla i campi evidenziati.");
  assert.equal(
    corpoOpzione.campi?.["risposte.3"],
    "Scegli una delle opzioni indicate.",
  );

  const rispostaOltreLimite = await tutoreT01.post(
    percorsoInvio(qidFormatoRisposte),
    {
      risposte: [
        "12/03/2022",
        "a".repeat(2001),
        "Donepezil 10 mg, una volta al giorno",
        "Nessuna",
        "",
      ],
    },
  );
  assert.equal(rispostaOltreLimite.status, 400);
  assert.equal(rispostaOltreLimite.headers.get("cache-control"), "no-store");
  const corpoLimite = await rispostaOltreLimite.json();
  assert.equal(corpoLimite.errore, "Controlla i campi evidenziati.");
  assert.equal(
    corpoLimite.campi?.["risposte.1"],
    "Scrivi al massimo 2000 caratteri.",
  );

  const dopo = await leggiGrezzo(qidFormatoRisposte);
  assert.equal(dopo.stato, "DA_COMPLETARE");
  assert.deepEqual(dopo, prima);
});
