import "../support/loader-ts.mjs";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { promisify } from "node:util";
import mongoose from "mongoose";

const execFileAsync = promisify(execFile);

const { isCifrato } = await import("@/db/crittografia");
const { generaEserciziCalibrati, verificaRisposta } = await import("@/db/generatore");
const {
  ErroreTransizioneSessione,
  avvia,
  calcolaPrestazioniDaSessioni,
  calcolaPunteggio,
  completa,
  getChiaviRecenti,
  getPrestazioniRecenti,
  getSessioniSvolte,
  riprendi,
  salvaAvanzamento,
  salvaRisposteConfermate,
  sospendi,
} = await import("@/db/models/SessioneStimolazione");

const ID_GIUSEPPE = "665000000000000000000005";
const ID_MARIA = "665000000000000000000006";

function creaUriDatabaseIsolato(uriBase) {
  const url = new URL(uriBase);
  url.pathname = `/mindcompanion_test_f2_${randomBytes(4).toString("hex")}`;
  return url.toString();
}

function opzioneErrata(esercizio) {
  const errata = esercizio.opzioniRisposta.find((opzione) => !verificaRisposta(esercizio, opzione));
  assert.ok(errata, `Nessuna opzione errata trovata per ${esercizio.chiave}`);
  return errata;
}

test(
  "F2-DB: verifica seed cifrato, validatore MongoDB, statechart su DB, interruzione e calcoli storici",
  { timeout: 60_000 },
  async (context) => {
    assert.ok(process.env.MONGODB_URI, "Imposta MONGODB_URI verso un database di test");

    const uriTest = creaUriDatabaseIsolato(process.env.MONGODB_URI);
    const envTest = { ...process.env, MONGODB_URI: uriTest };

    await execFileAsync(process.execPath, ["src/db/setup/applica.mjs", "--reset"], { env: envTest });

    await mongoose.connect(uriTest, { serverSelectionTimeoutMS: 10_000 });
    context.after(async () => {
      try {
        if (mongoose.connection.readyState !== 0) {
          await mongoose.connection.dropDatabase();
        }
      } finally {
        await mongoose.disconnect();
      }
    });

    const db = mongoose.connection.db;
    const collezione = db.collection("sessioniStimolazione");
    const giuseppeId = new mongoose.Types.ObjectId(ID_GIUSEPPE);

    // Frame F2-DB-SEED & RNF_FUN_4: le 8 sessioni del seed di Giuseppe sono cifrate nel DB.
    const rawSeedDocs = await collezione.find({ paziente: giuseppeId }).sort({ data: -1 }).toArray();
    assert.equal(rawSeedDocs.length, 8);
    for (const rawDoc of rawSeedDocs) {
      assert.equal(rawDoc.esercizi.length, 5);
      if (rawDoc.stato === "COMPLETATA") {
        assert.equal(typeof rawDoc.punteggio, "string");
        assert.equal(isCifrato(rawDoc.punteggio), true);
      } else {
        assert.equal(rawDoc.stato, "INTERROTTA");
        assert.equal(rawDoc.punteggio, null);
      }
      for (const es of rawDoc.esercizi) {
        for (const rispostaRaw of es.risposte ?? []) {
          assert.equal(typeof rispostaRaw, "string");
          assert.equal(isCifrato(rispostaRaw), true);
          assert.equal(rispostaRaw.includes("rispostaData"), false);
        }
      }
    }

    const sessioniGiuseppe = await getSessioniSvolte(ID_GIUSEPPE);
    assert.equal(sessioniGiuseppe.length, 8);
    assert.equal(sessioniGiuseppe[0].stato, "COMPLETATA");
    assert.equal(sessioniGiuseppe[1].stato, "INTERROTTA");
    assert.equal(sessioniGiuseppe[1].punteggio, null);
    assert.equal(typeof sessioniGiuseppe[0].punteggio, "number");
    assert.equal(
      sessioniGiuseppe[0].punteggio,
      calcolaPunteggio(sessioniGiuseppe[0].esercizi),
    );

    // Validatore MongoDB: rifiuta < 5 esercizi, punteggio in chiaro o risposte in chiaro.
    const eserciziValidi = generaEserciziCalibrati(2, 5, { seme: 500 });
    await assert.rejects(() =>
      collezione.insertOne({
        paziente: new mongoose.Types.ObjectId(ID_MARIA),
        piano: null,
        data: new Date(),
        stato: "COMPLETATA",
        punteggio: 80,
        livelloDifficolta: 2,
        esercizi: eserciziValidi.map((e) => ({ ...e, risposte: [] })),
      }),
    );
    await assert.rejects(() =>
      collezione.insertOne({
        paziente: new mongoose.Types.ObjectId(ID_MARIA),
        piano: null,
        data: new Date(),
        stato: "IN_SVOLGIMENTO",
        punteggio: null,
        livelloDifficolta: 2,
        esercizi: eserciziValidi.slice(0, 4).map((e) => ({ ...e, risposte: [] })),
      }),
    );
    await assert.rejects(() =>
      collezione.insertOne({
        paziente: new mongoose.Types.ObjectId(ID_MARIA),
        piano: null,
        data: new Date(),
        stato: "IN_SVOLGIMENTO",
        punteggio: null,
        livelloDifficolta: 2,
        esercizi: eserciziValidi.map((e, i) => ({
          ...e,
          risposte: i === 0 ? [{ rispostaData: "IN_CHIARO", corretta: true, livelloAiuto: 0, confermata: true, dataOra: new Date() }] : [],
        })),
      }),
    );

    // Frame F2-DB-LIFECYCLE (UC_PZ_1, RNF_AFF_1): ciclo completo con sospensione e ripresa.
    const eserciziCiclo = generaEserciziCalibrati(2, 5, { seme: 2026 });
    const avviata = await avvia({
      pazienteId: ID_MARIA,
      pianoId: null,
      livelloDifficolta: 2,
      esercizi: eserciziCiclo,
      data: new Date("2026-12-02T09:00:00Z"),
    });
    assert.equal(avviata.stato, "IN_SVOLGIMENTO");
    assert.equal(avviata.punteggio, null);
    assert.equal(avviata.esercizi.length, 5);

    // Esercizio 0: errore + aiuto 1 corretto (0.5)
    await salvaAvanzamento(avviata.id, avviata.esercizi[0].id, {
      rispostaData: opzioneErrata(eserciziCiclo[0]),
      corretta: false,
      livelloAiuto: 0,
      confermata: true,
    });
    await salvaAvanzamento(avviata.id, avviata.esercizi[0].id, {
      rispostaData: eserciziCiclo[0].rispostaCorretta,
      corretta: true,
      livelloAiuto: 1,
      confermata: true,
    });
    await assert.rejects(
      () =>
        salvaAvanzamento(avviata.id, avviata.esercizi[0].id, {
          rispostaData: eserciziCiclo[0].rispostaCorretta,
          corretta: true,
          livelloAiuto: 2,
          confermata: true,
        }),
      ErroreTransizioneSessione,
    );

    // Connessione persa -> SOSPESA
    const sospesa = await sospendi(avviata.id);
    assert.equal(sospesa.stato, "SOSPESA");
    await assert.rejects(() => sospendi(avviata.id), ErroreTransizioneSessione);
    await assert.rejects(() => completa(avviata.id), ErroreTransizioneSessione);
    await assert.rejects(() => salvaRisposteConfermate(avviata.id, []), ErroreTransizioneSessione);
    await assert.rejects(
      () =>
        salvaAvanzamento(avviata.id, 1, {
          rispostaData: eserciziCiclo[1].rispostaCorretta,
          corretta: true,
          livelloAiuto: 0,
          confermata: true,
        }),
      ErroreTransizioneSessione,
    );

    // Connessione ristabilita -> ripresa sull'esercizio 1 (primo non concluso)
    const ripresaUno = await riprendi(avviata.id);
    assert.equal(ripresaUno.sessione.stato, "IN_SVOLGIMENTO");
    assert.equal(ripresaUno.tuttiEserciziConclusi, false);
    assert.equal(ripresaUno.indiceEsercizio, 1);
    assert.equal(ripresaUno.esercizioCorrente?.id, avviata.esercizi[1].id);
    assert.equal(ripresaUno.sessione.esercizi[0].risposte.length, 2);

    // Non si può completare finché mancano esercizi
    await assert.rejects(() => completa(avviata.id), ErroreTransizioneSessione);

    // Esercizio 1: corretto al 1° tentativo (1)
    await salvaAvanzamento(avviata.id, 1, {
      rispostaData: eserciziCiclo[1].rispostaCorretta,
      corretta: true,
      livelloAiuto: 0,
      confermata: true,
    });
    // Esercizio 2: corretto al 2° aiuto (0.25)
    await salvaAvanzamento(avviata.id, 2, {
      rispostaData: eserciziCiclo[2].rispostaCorretta,
      corretta: true,
      livelloAiuto: 2,
      confermata: true,
    });
    // Esercizio 3: esaurimento aiuti (0)
    await salvaAvanzamento(avviata.id, 3, {
      rispostaData: opzioneErrata(eserciziCiclo[3]),
      corretta: false,
      livelloAiuto: 2,
      confermata: true,
    });
    // Esercizio 4: corretto al 1° tentativo (1)
    await salvaAvanzamento(avviata.id, 4, {
      rispostaData: eserciziCiclo[4].rispostaCorretta,
      corretta: true,
      livelloAiuto: 0,
      confermata: true,
    });

    // Sospensione quando tutti gli esercizi sono già conclusi -> riprendi porta a Esercizi terminati
    await sospendi(avviata.id);
    const ripresaFinale = await riprendi(avviata.id);
    assert.equal(ripresaFinale.tuttiEserciziConclusi, true);
    assert.equal(ripresaFinale.esercizioCorrente, null);
    assert.equal(ripresaFinale.indiceEsercizio, null);

    // Media: (0.5 + 1 + 0.25 + 0 + 1) / 5 = 2.75 / 5 = 55
    const completata = await completa(avviata.id);
    assert.equal(completata.stato, "COMPLETATA");
    assert.equal(completata.punteggio, 55);

    const rawCompletata = await collezione.findOne({ _id: new mongoose.Types.ObjectId(avviata.id) });
    assert.equal(typeof rawCompletata?.punteggio, "string");
    assert.equal(isCifrato(rawCompletata?.punteggio), true);
    assert.equal(rawCompletata?.punteggio.includes("55"), false);

    // Stato finale COMPLETATA: nessuna transizione consentita
    await assert.rejects(() => sospendi(avviata.id), ErroreTransizioneSessione);
    await assert.rejects(() => riprendi(avviata.id), ErroreTransizioneSessione);
    await assert.rejects(() => completa(avviata.id), ErroreTransizioneSessione);
    await assert.rejects(() => salvaRisposteConfermate(avviata.id, []), ErroreTransizioneSessione);

    // Frame F2-DB-INTERROTTA (UC_PZ_1 5.a4): salva solo confermate, scarta bozze, blocca riprendi.
    const eserciziInterrotta = generaEserciziCalibrati(2, 5, { seme: 2027 });
    const sessioneUscita = await avvia({
      pazienteId: ID_MARIA,
      pianoId: null,
      livelloDifficolta: 2,
      esercizi: eserciziInterrotta,
      data: new Date("2026-12-02T11:00:00Z"),
    });
    await salvaAvanzamento(sessioneUscita.id, 0, {
      rispostaData: eserciziInterrotta[0].rispostaCorretta,
      corretta: true,
      livelloAiuto: 0,
      confermata: true,
    });
    // Bozza non confermata salvata in avanzamento sull'esercizio 1: dovrà essere scartata all'uscita.
    await salvaAvanzamento(sessioneUscita.id, 1, {
      rispostaData: "BOZZA_NON_CONFERMATA",
      corretta: false,
      livelloAiuto: 0,
      confermata: false,
    });

    const interrotta = await salvaRisposteConfermate(sessioneUscita.id, [
      {
        esercizioId: sessioneUscita.esercizi[1].id,
        risposta: {
          rispostaData: eserciziInterrotta[1].rispostaCorretta,
          corretta: true,
          livelloAiuto: 0,
          confermata: true,
        },
      },
      {
        esercizioId: sessioneUscita.esercizi[2].id,
        risposta: {
          rispostaData: "ALTRA_BOZZA",
          corretta: true,
          livelloAiuto: 0,
          confermata: false,
        },
      },
    ]);
    assert.equal(interrotta.stato, "INTERROTTA");
    assert.equal(interrotta.punteggio, null);
    assert.equal(interrotta.esercizi[0].risposte.length, 1);
    assert.equal(interrotta.esercizi[1].risposte.length, 1);
    assert.equal(interrotta.esercizi[1].risposte[0].confermata, true);
    assert.equal(interrotta.esercizi[1].risposte[0].rispostaData, eserciziInterrotta[1].rispostaCorretta);
    assert.equal(interrotta.esercizi[2].risposte.length, 0);

    await assert.rejects(() => riprendi(sessioneUscita.id), ErroreTransizioneSessione);
    await assert.rejects(() => completa(sessioneUscita.id), ErroreTransizioneSessione);
    await assert.rejects(() => sospendi(sessioneUscita.id), ErroreTransizioneSessione);

    // Frame F2-DB-STORICO: getChiaviRecenti e getPrestazioniRecenti
    const chiaviRecenti = await getChiaviRecenti(ID_GIUSEPPE, 2);
    const atteseUltimeDue = Array.from(
      new Set([
        ...sessioniGiuseppe[0].esercizi.map((e) => e.chiave),
        ...sessioniGiuseppe[1].esercizi.map((e) => e.chiave),
      ]),
    );
    assert.deepEqual(chiaviRecenti.sort(), atteseUltimeDue.sort());

    const prestazioniGiuseppe = await getPrestazioniRecenti(ID_GIUSEPPE, 5);
    const ultimeCinqueCompletate = sessioniGiuseppe
      .filter((s) => s.stato === "COMPLETATA")
      .slice(0, 5);
    assert.deepEqual(prestazioniGiuseppe, calcolaPrestazioniDaSessioni(ultimeCinqueCompletate));

    const prestazioniInesistente = await getPrestazioniRecenti("665000000000000000000999", 5);
    assert.deepEqual(prestazioniInesistente, { MEMORIA: 0.5, ATTENZIONE: 0.5, LINGUAGGIO: 0.5 });
  },
);
