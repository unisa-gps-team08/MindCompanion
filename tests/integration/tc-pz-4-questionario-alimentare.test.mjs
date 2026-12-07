import assert from "node:assert/strict";
import { after, test } from "node:test";
import mongoose from "mongoose";
import { usaAmbienteIntegrazione } from "../helpers/ambiente.mjs";
import { verificaCampoCifrato } from "../helpers/cifratura.mjs";
import { importaDaSrc } from "../helpers/risoluzione-ts.mjs";
import { UTENTI_SEED, accedi, accediConEmail, creaClient } from "../helpers/sessione.mjs";
import { FIXTURE, inserisciDatiDiTest } from "../fixtures/dati-di-test.mjs";

// TC_PZ_4.1–4.4 (Issue #192, C08_TP §7.3.2, C08_TCS §2.3.2, UC_PZ_2, RF_PZ_4):
// test di integrazione su API /api/patient/questionnaires/*, sicurezza (RNF_FUN_3),
// cifratura a riposo AES-256 (RNF_FUN_4), servizio condiviso con RF_TT_8 e visibilità per RF_NT_2.
// Le interazioni visibili solo in browser (avviso offline, dialog conferma uscita, bordi rossi e
// focus nel DOM) sono demandate ai test di sistema (#140).

const P01 = FIXTURE.PAZIENTE_QUESTIONARIO_ALIMENTARE;
const P02 = FIXTURE.PAZIENTE_SENZA_PIANO_ALIMENTARE;
const Q01 = FIXTURE.QUESTIONARIO_ALIMENTARE_DA_COMPLETARE;
const ID_INESISTENTE = "665000000000000000000999";
const MESSAGGIO_403_UNIFORME = "Accesso negato: il questionario non è tra quelli a te destinati.";
const MESSAGGIO_GIA_COMPLETATO = "Il questionario è già stato completato.";

const ELENCO_PAZIENTE = "/api/patient/questionnaires";
const dettaglio = (qid) => `${ELENCO_PAZIENTE}/${qid}`;
const bozza = (qid) => `${ELENCO_PAZIENTE}/${qid}/draft`;
const invio = (qid) => `${ELENCO_PAZIENTE}/${qid}/submit`;

let pazienteP01;
let pazienteP02;
let nutrizionista;
let tutore;
let modelQuestionario;
let idInformativoPerP01;
let idAlimentareCreatoPerP01;

const ambiente = usaAmbienteIntegrazione({
  nome: "tc_pz_4",
  async prepara({ uri, baseUrl }) {
    await inserisciDatiDiTest(uri);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
    modelQuestionario = await importaDaSrc("db/models/Questionario");

    // Questionari aggiuntivi creati via model per verificare isolamento per tipo e per stato.
    idInformativoPerP01 = await modelQuestionario.creaQuestionario(
      "QUESTIONARIO_INFORMATIVO",
      UTENTI_SEED.MEDICO.id,
      P01.id,
      [{ testo: "Domanda informativa di test", obbligatoria: true }],
    );
    await modelQuestionario.invia(
      idInformativoPerP01,
      P01.id,
      "QUESTIONARIO_INFORMATIVO",
      [P01.id],
    );
    idAlimentareCreatoPerP01 = await modelQuestionario.creaQuestionario(
      "QUESTIONARIO_ALIMENTARE",
      UTENTI_SEED.NUTRIZIONISTA.id,
      P01.id,
      [{ testo: "Domanda non ancora inviata", obbligatoria: true }],
    );

    pazienteP01 = await accediConEmail(baseUrl, P01.email);
    pazienteP02 = await accediConEmail(baseUrl, P02.email);
    nutrizionista = await accedi(baseUrl, "NUTRIZIONISTA");
    tutore = await accedi(baseUrl, "TUTORE");
  },
});

after(async () => {
  await mongoose.connection.close();
});

const questionariCollection = () => ambiente.db.collection("questionari");

async function leggiDocumentoGrezzo(qid) {
  return questionariCollection().findOne({ _id: new mongoose.Types.ObjectId(qid) });
}

test("Controllo accessi (RNF_FUN_3) – 401 senza sessione, 403 per ruolo diverso da PAZIENTE e 403 uniforme su [qid] non autorizzati", async () => {
  const anonimo = creaClient(ambiente.baseUrl);
  assert.equal((await anonimo.get(ELENCO_PAZIENTE)).status, 401);
  assert.equal((await anonimo.get(dettaglio(Q01))).status, 401);
  assert.equal((await anonimo.put(bozza(Q01), { risposte: ["3 pasti", "No"] })).status, 401);
  assert.equal((await anonimo.post(invio(Q01), { risposte: ["3 pasti", "No"] })).status, 401);

  for (const ruolo of ["AMMINISTRATORE", "MEDICO", "NUTRIZIONISTA", "TUTORE"]) {
    const client = await accedi(ambiente.baseUrl, ruolo);
    assert.equal((await client.get(ELENCO_PAZIENTE)).status, 403, `GET elenco per ${ruolo}`);
    assert.equal((await client.get(dettaglio(Q01))).status, 403, `GET dettaglio per ${ruolo}`);
    assert.equal(
      (await client.put(bozza(Q01), { risposte: ["3 pasti", "No"] })).status,
      403,
      `PUT draft per ${ruolo}`,
    );
    assert.equal(
      (await client.post(invio(Q01), { risposte: ["3 pasti", "No"] })).status,
      403,
      `POST submit per ${ruolo}`,
    );
  }

  // [qid] inesistente, id malformato, di altro paziente, non inviato (CREATO) o di altro tipo
  // (QUESTIONARIO_INFORMATIVO) devono restituire esattamente lo stesso 403 (nessun leak di esistenza).
  const casiNegati = [
    { client: pazienteP02, qid: Q01, etichetta: "questionario alimentare di altro paziente" },
    { client: pazienteP01, qid: ID_INESISTENTE, etichetta: "qid inesistente" },
    { client: pazienteP01, qid: "id-non-valido", etichetta: "qid malformato" },
    {
      client: pazienteP01,
      qid: FIXTURE.QUESTIONARIO_INFORMATIVO_DA_COMPLETARE,
      etichetta: "questionario informativo di altro paziente",
    },
    {
      client: pazienteP01,
      qid: idInformativoPerP01,
      etichetta: "questionario informativo destinato a P01 su endpoint alimentare",
    },
    {
      client: pazienteP01,
      qid: idAlimentareCreatoPerP01,
      etichetta: "questionario alimentare in stato CREATO (non inviato)",
    },
  ];

  for (const { client, qid, etichetta } of casiNegati) {
    for (const [metodo, esegui] of [
      ["GET", () => client.get(dettaglio(qid))],
      ["PUT", () => client.put(bozza(qid), { risposte: ["3 pasti", "No"] })],
      ["POST", () => client.post(invio(qid), { risposte: ["3 pasti", "No"] })],
    ]) {
      const risposta = await esegui();
      assert.equal(risposta.status, 403, `${metodo} su ${etichetta}`);
      assert.equal(risposta.headers.get("cache-control"), "no-store");
      assert.deepEqual(await risposta.json(), { errore: MESSAGGIO_403_UNIFORME });
    }
  }

  const doc = await leggiDocumentoGrezzo(Q01);
  assert.equal(doc?.stato, "DA_COMPLETARE");
  assert.equal(doc?.bozzaRisposte, undefined);
  assert.equal(doc?.risposte, undefined);
});

test("TC_PZ_4.1 – nessun questionario alimentare DA_COMPLETARE: elenco vuoto (200) e area personale senza errori", async () => {
  const rispostaApi = await pazienteP02.get(ELENCO_PAZIENTE);
  assert.equal(rispostaApi.status, 200);
  assert.equal(rispostaApi.headers.get("cache-control"), "no-store");
  assert.deepEqual(await rispostaApi.json(), { questionari: [] });

  // La route della Home Paziente risponde senza errori e non include il link di compilazione nel markup.
  const rispostaHome = await pazienteP02.get("/paziente");
  assert.equal(rispostaHome.status, 200);
  const htmlHome = await rispostaHome.text();
  assert.equal(htmlHome.includes("Compila questionario alimentare"), false);

  // Per P01 compare solo il questionario alimentare DA_COMPLETARE (non quello informativo né CREATO)
  // e l'elenco non espone campi sanitari (bozzaRisposte/risposte).
  const rispostaP01 = await pazienteP01.get(ELENCO_PAZIENTE);
  assert.equal(rispostaP01.status, 200);
  assert.equal(rispostaP01.headers.get("cache-control"), "no-store");
  const corpoP01 = await rispostaP01.json();
  assert.equal(corpoP01.questionari.length, 1);
  assert.equal(corpoP01.questionari[0].id, Q01);
  assert.equal(corpoP01.questionari[0].tipo, "QUESTIONARIO_ALIMENTARE");
  assert.equal(corpoP01.questionari[0].stato, "DA_COMPLETARE");
  assert.equal("risposte" in corpoP01.questionari[0], false);
  assert.equal("bozzaRisposte" in corpoP01.questionari[0], false);
});

test("TC_PZ_4.2 – invio con campi obbligatori vuoti o formato non valido: 400 con errori per campo e stato DA_COMPLETARE", async () => {
  // Campi obbligatori vuoti (risposta libera vuota + scelta multipla non selezionata).
  const vuoto = await pazienteP01.post(invio(Q01), { risposte: ["   ", ""] });
  assert.equal(vuoto.status, 400);
  assert.equal(vuoto.headers.get("cache-control"), "no-store");
  assert.deepEqual(await vuoto.json(), {
    errore: "Controlla i campi evidenziati.",
    campi: {
      "risposte.0": "Questa risposta è obbligatoria.",
      "risposte.1": "Scegli una risposta.",
    },
  });

  // Opzione non prevista tra quelle della domanda a scelta multipla.
  const opzioneErrata = await pazienteP01.post(invio(Q01), { risposte: ["3 pasti", "Forse"] });
  assert.equal(opzioneErrata.status, 400);
  assert.deepEqual(await opzioneErrata.json(), {
    errore: "Controlla i campi evidenziati.",
    campi: { "risposte.1": "Scegli una delle opzioni indicate." },
  });

  // Risposta testuale oltre il limite di 2000 caratteri.
  const oltreLimite = await pazienteP01.post(invio(Q01), {
    risposte: ["a".repeat(2001), "No"],
  });
  assert.equal(oltreLimite.status, 400);
  assert.deepEqual(await oltreLimite.json(), {
    errore: "Controlla i campi evidenziati.",
    campi: { "risposte.0": "Scrivi al massimo 2000 caratteri." },
  });

  // Payload malformato / numero risposte errato.
  const formatoErrato = await pazienteP01.post(invio(Q01), { risposte: ["solo una"] });
  assert.equal(formatoErrato.status, 400);
  assert.deepEqual(await formatoErrato.json(), {
    errore: "Controlla i campi evidenziati.",
    campi: { risposte: "Le risposte non corrispondono alle domande del questionario." },
  });

  // Lo stato su MongoDB resta invariato in DA_COMPLETARE senza risposte definitive.
  const doc = await leggiDocumentoGrezzo(Q01);
  assert.equal(doc?.stato, "DA_COMPLETARE");
  assert.equal(doc?.risposte, undefined);
  assert.equal(doc?.dataCompletamento, null);
});

test("TC_PZ_4.3 – salvataggio bozza cifrata AES-256 (RNF_FUN_4) e recupero del 100% dei campi alla riapertura (RNF_AFF_2)", async () => {
  const testoBozzaParziale = "3 pasti leggeri al giorno fixture";
  const salvaParziale = await pazienteP01.put(bozza(Q01), {
    risposte: [`  ${testoBozzaParziale}  `, ""],
  });
  assert.equal(salvaParziale.status, 200);
  assert.equal(salvaParziale.headers.get("cache-control"), "no-store");
  assert.deepEqual(await salvaParziale.json(), { id: Q01, stato: "DA_COMPLETARE" });

  // Verifica diretta su MongoDB: stato DA_COMPLETARE e bozzaRisposte cifrata (mai in chiaro).
  const docDopoParziale = await leggiDocumentoGrezzo(Q01);
  assert.equal(docDopoParziale?.stato, "DA_COMPLETARE");
  assert.equal(docDopoParziale?.dataCompletamento, null);
  assert.equal(docDopoParziale?.risposte, undefined);
  verificaCampoCifrato(docDopoParziale, "bozzaRisposte", testoBozzaParziale);

  // Nuova sessione del paziente (simula uscita/ricaricamento dopo disconnessione): recupera il 100%.
  const nuovaSessioneP01 = await accediConEmail(ambiente.baseUrl, P01.email);
  const riapertura = await nuovaSessioneP01.get(dettaglio(Q01));
  assert.equal(riapertura.status, 200);
  assert.equal(riapertura.headers.get("cache-control"), "no-store");
  const corpoRiapertura = await riapertura.json();
  assert.equal(corpoRiapertura.questionario.id, Q01);
  assert.equal(corpoRiapertura.questionario.tipo, "QUESTIONARIO_ALIMENTARE");
  assert.equal(corpoRiapertura.questionario.stato, "DA_COMPLETARE");
  assert.deepEqual(corpoRiapertura.questionario.risposte, [testoBozzaParziale, ""]);

  // Aggiornamento bozza con tutte le risposte + rifiuto bozza con formato non valido senza perdere la precedente.
  const testoBozzaAggiornata = "4 pasti equilibrati fixture";
  const salvaCompleta = await nuovaSessioneP01.put(bozza(Q01), {
    risposte: [testoBozzaAggiornata, "Sì"],
  });
  assert.equal(salvaCompleta.status, 200);

  const bozzaInvalida = await nuovaSessioneP01.put(bozza(Q01), {
    risposte: [testoBozzaAggiornata, "OpzioneInesistente"],
  });
  assert.equal(bozzaInvalida.status, 400);

  const verificaFinaleBozza = await pazienteP01.get(dettaglio(Q01));
  assert.equal(verificaFinaleBozza.status, 200);
  assert.deepEqual((await verificaFinaleBozza.json()).questionario.risposte, [
    testoBozzaAggiornata,
    "Sì",
  ]);
  verificaCampoCifrato(await leggiDocumentoGrezzo(Q01), "bozzaRisposte", [
    testoBozzaAggiornata,
    "Sì",
  ]);
});

test("TC_PZ_4.4 – invio definitivo valido, cifratura AES-256, sola lettura, visibilità nutrizionista e 409 sul secondo invio", async () => {
  const risposteDefinitive = ["3 pasti principali e 2 spuntini fixture", "No"];

  const primoInvio = await pazienteP01.post(invio(Q01), { risposte: risposteDefinitive });
  assert.equal(primoInvio.status, 200);
  assert.equal(primoInvio.headers.get("cache-control"), "no-store");
  assert.deepEqual(await primoInvio.json(), { id: Q01, stato: "COMPLETATO" });

  // Verifica su MongoDB: stato COMPLETATO, dataCompletamento valorizzata, risposte cifrate e bozza rimossa.
  const docCompletato = await leggiDocumentoGrezzo(Q01);
  assert.equal(docCompletato?.stato, "COMPLETATO");
  assert.ok(docCompletato?.dataCompletamento instanceof Date);
  assert.equal(docCompletato?.bozzaRisposte, undefined);
  verificaCampoCifrato(docCompletato, "risposte", risposteDefinitive);

  // Verifica decifratura tramite il model.
  const risposteModel = await modelQuestionario.getRisposte(
    Q01,
    P01.id,
    "QUESTIONARIO_ALIMENTARE",
  );
  assert.ok(risposteModel);
  assert.deepEqual(risposteModel.risposte, risposteDefinitive);
  assert.ok(risposteModel.dataCompletamento);

  // Non compare più nell'elenco dei questionari da compilare e in lettura è COMPLETATO (sola lettura).
  const elencoDopoInvio = await pazienteP01.get(ELENCO_PAZIENTE);
  assert.equal(elencoDopoInvio.status, 200);
  assert.deepEqual(await elencoDopoInvio.json(), { questionari: [] });

  const letturaSolaLettura = await pazienteP01.get(dettaglio(Q01));
  assert.equal(letturaSolaLettura.status, 200);
  const { questionario } = await letturaSolaLettura.json();
  assert.equal(questionario.stato, "COMPLETATO");
  assert.ok(questionario.dataCompletamento);
  assert.deepEqual(questionario.risposte, risposteDefinitive);

  // Il nutrizionista associato vede il questionario completato e le risposte decifrate (RF_NT_2).
  const elencoNutrizionista = await nutrizionista.get(
    `/api/nutritionist/patients/${P01.id}/questionnaires`,
  );
  assert.equal(elencoNutrizionista.status, 200);
  const { questionari: listaNutrizionista } = await elencoNutrizionista.json();
  const voceNutrizionista = listaNutrizionista.find((voce) => voce.id === Q01);
  assert.equal(voceNutrizionista?.stato, "COMPLETATO");
  assert.ok(voceNutrizionista?.dataCompletamento);

  const risposteNutrizionista = await nutrizionista.get(
    `/api/nutritionist/patients/${P01.id}/questionnaires/${Q01}`,
  );
  assert.equal(risposteNutrizionista.status, 200);
  const corpoNutrizionista = await risposteNutrizionista.json();
  assert.deepEqual(corpoNutrizionista.risposte, risposteDefinitive);
  assert.ok(corpoNutrizionista.dataCompletamento);

  // Secondo invio e salvataggio bozza dopo il completamento ricevono 409 Conflict senza alterare i dati.
  const secondoInvio = await pazienteP01.post(invio(Q01), {
    risposte: ["Tentativo modifica", "Sì"],
  });
  assert.equal(secondoInvio.status, 409);
  assert.equal(secondoInvio.headers.get("cache-control"), "no-store");
  assert.deepEqual(await secondoInvio.json(), { errore: MESSAGGIO_GIA_COMPLETATO });

  const bozzaDopoInvio = await pazienteP01.put(bozza(Q01), {
    risposte: ["Altra bozza", "Sì"],
  });
  assert.equal(bozzaDopoInvio.status, 409);
  assert.deepEqual(await bozzaDopoInvio.json(), { errore: MESSAGGIO_GIA_COMPLETATO });

  const docDopoSecondoInvio = await leggiDocumentoGrezzo(Q01);
  assert.equal(docDopoSecondoInvio?.stato, "COMPLETATO");
  assert.deepEqual(docDopoSecondoInvio?.risposte, docCompletato?.risposte);
  assert.equal(
    docDopoSecondoInvio?.dataCompletamento?.getTime(),
    docCompletato?.dataCompletamento?.getTime(),
  );
});

test("Servizio condiviso (RF_TT_8 / RF_PZ_4) – il controller condiviso mantiene invariata la compilazione del tutore", async () => {
  const qInformativo = FIXTURE.QUESTIONARIO_INFORMATIVO_DA_COMPLETARE;
  const pazInformativo = FIXTURE.PAZIENTE_QUESTIONARI_INFORMATIVI.id;

  const elencoTutore = await tutore.get(`/api/guardian/patients/${pazInformativo}/questionnaires`);
  assert.equal(elencoTutore.status, 200);

  const dettaglioTutore = await tutore.get(`/api/guardian/questionnaires/${qInformativo}`);
  assert.equal(dettaglioTutore.status, 200);

  const bozzaTutore = await tutore.put(`/api/guardian/questionnaires/${qInformativo}/draft`, {
    risposte: ["Sette ore di sonno", "Sì"],
  });
  assert.equal(bozzaTutore.status, 200);

  // Il paziente non può accedere agli endpoint del tutore.
  assert.equal((await pazienteP01.get(`/api/guardian/questionnaires/${qInformativo}`)).status, 403);
});
