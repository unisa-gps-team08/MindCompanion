# Test

I test usano `node:test` e partono tutti con `pnpm test`. `pnpm test:integration`
esegue solo `tests/integration/`.

| Cartella             | Contenuto                                                         |
| -------------------- | ----------------------------------------------------------------- |
| `tests/unit/`        | Test di unità sui moduli TypeScript di `src/` (generatore, `lib`) |
| `tests/integration/` | Test di integrazione: API di Next.js con MongoDB                  |
| `tests/helpers/`     | Moduli comuni a tutti i test                                      |
| `tests/fixtures/`    | Dati fittizi aggiunti dai test dopo il reset con il seed          |

## Eseguire i test in locale

I test di integrazione avviano `next start`, quindi serve prima una build, e
creano un database a parte per ogni file a partire da `MONGODB_URI`. Ogni
file elimina il proprio database alla fine, anche se un test fallisce. I test
di unità non hanno bisogno né di MongoDB né della build.

**Con Docker Compose**, il modo più semplice: build e test girano nel
container `web`, che raggiunge il MongoDB di `compose.yaml` sulla rete
interna.

```sh
docker compose run --build --rm -T web sh -c 'pnpm build && pnpm test'
```

**Fuori da Docker**, con Node.js 24 sul computer: il MongoDB di Compose non
espone la porta, quindi serve un MongoDB raggiungibile, ad esempio la stessa
immagine con la porta pubblicata solo in locale.

```sh
docker run -d --rm --name mindcompanion-test-mongo -p 127.0.0.1:27018:27017 mongo:8.0
pnpm build
MONGODB_URI=mongodb://127.0.0.1:27018/mindcompanion_test pnpm test
docker stop mindcompanion-test-mongo
```

In PowerShell la terza riga diventa
`$env:MONGODB_URI = "mongodb://127.0.0.1:27018/mindcompanion_test"; pnpm test`.

Se `CHIAVE_CIFRATURA` non è impostata, gli helper usano la chiave di sviluppo,
la stessa del seed: `next start` gira in produzione, dove la chiave è
obbligatoria.

## Helper (`tests/helpers/`)

- `ambiente.mjs`: `usaAmbienteIntegrazione({ nome })` registra `before` e
  `after` del file. Crea il database isolato, lo resetta con
  `src/db/setup/applica.mjs --reset`, apre una connessione Mongoose diretta e
  avvia Next.js su una porta libera, aspettando `/api/health`. Alla fine
  arresta il server ed elimina il database. Dopo il `before` l'oggetto
  restituito contiene `db`, `connessione`, `uri`, `env` e `baseUrl`. Con
  `avviaServer: false` non avvia Next.js. Fixture e login vanno nell'opzione
  `prepara(ambiente)`, che gira nello stesso `before`: i `before` di primo
  livello di `node:test` partono insieme, quindi un secondo `before` non
  troverebbe l'ambiente pronto.
- `sessione.mjs`: `UTENTI_SEED` (id ed e-mail per ruolo), `accedi(baseUrl,
  ruolo)` e `accediConEmail(baseUrl, email)` restituiscono un client che riusa
  il cookie di sessione (`get`, `post`, `put`, `patch`, `delete`).
  `creaClient(baseUrl)` è il client senza sessione. Un body stringa viene
  inviato così com'è, per provare JSON non validi.
- `cifratura.mjs`: `verificaCampoCifrato(documentoGrezzo, campo, valoreInChiaro)`
  controlla che il campo esista e non contenga il valore in chiaro
  (RNF_FUN_4). Accetta campi annidati in array, ad esempio `pasti.alimenti`.
- `risoluzione-ts.mjs`: `importaDaSrc("db/generatore/casuale")` importa un
  modulo TypeScript di `src/`. Node 24 toglie i tipi da solo, ma non risolve
  l'alias `@/*`, gli import senza estensione e gli export con nome di Mongoose
  (`mongoose-esm.mjs`): l'hook li risolve solo nei test. Va usato con
  `await importaDaSrc(...)` e non con un import statico.

## Dati di test (`tests/fixtures/dati-di-test.mjs`)

`inserisciDatiDiTest(ambiente.uri)` aggiunge al database già resettato:

- un utente con ruolo diverso da Paziente, un secondo medico, un secondo
  nutrizionista e un secondo tutore;
- pazienti del medico del seed: senza piano di stimolazione, con piano
  `ATTIVO` e con piano `SOSPESO`;
- pazienti del nutrizionista del seed: senza piano alimentare e con piano
  alimentare;
- un questionario informativo `DA_COMPLETARE` con due tutori destinatari, uno
  `COMPLETATO` e un questionario alimentare `DA_COMPLETARE` con il paziente
  come destinatario.

Gli id e le e-mail sono in `FIXTURE`, i valori sanitari in chiaro in
`VALORI_IN_CHIARO`. Piani e questionari passano dai model, quindi i dati
sanitari arrivano cifrati. Gli utenti hanno la password del seed.

## Regole

- Un test per ogni test frame, con l'identificativo del frame all'inizio del
  nome, ad esempio `TC_AD_8.2 – ruolo fuori dall'elenco → 400`.
- Gli esiti attesi vengono dal Test Plan e dal RAD, non dall'implementazione.
- Solo dati fittizi.

## Tracciabilità frame → test

Ogni issue `[Test]` aggiunge qui le righe dei propri frame.

| Frame              | File di test                                 | Issue |
| ------------------ | -------------------------------------------- | ----- |
| RF_AD_3 (regressione #22) | `tests/integration/elimina-utente.test.mjs` | #130 |
| Esempio di unità (generatore) | `tests/unit/generatore-casuale.test.mjs` | #130 |
| TC_AD_8.1–TC_AD_8.13 (parti solo UI di TC_AD_8.8 e TC_AD_8.10 saltate: solo interfaccia, #140) | `tests/integration/assegna-associazione.test.mjs` | #131, #198 |
| RNF_FUN_2, RF_PZ_1, RF_PZ_6, RNF_PRE_1 (unità Generatore Esercizi, C08_TP §7.2.3) | `tests/unit/generatore-esercizi.test.mjs` | #135, #203 |
| TC_PZ_1.1–TC_PZ_1.10 | `tests/integration/tc-pz-1-svolgi-sessione.test.mjs` | #183 |
| TC_TT_8.1–TC_TT_8.8 | `tests/integration/questionario-informativo-tutore.test.mjs` | #186 |
| TC_MD_1.1–TC_MD_1.12 (TC_MD_1.11 saltato: solo interfaccia, #140) | `tests/integration/crea-piano-stimolazione.test.mjs` | #181 |
| TC_NT_1.1–TC_NT_1.9 | `tests/integration/crea-piano-alimentare.test.mjs` | #185 |
| TC_MD_4.1–TC_MD_4.14 (TC_MD_4.4 e TC_MD_4.13 saltati: solo interfaccia, #140) | `tests/integration/tc-md-4-revisione-piano.test.mjs` | #182 |
| TC_PZ_4.1–TC_PZ_4.4 (unità sul servizio condiviso incluse) | `tests/integration/tc-pz-4-questionario-alimentare.test.mjs`, `tests/unit/compilazione-questionario.test.mjs` | #192 |
| Flusso Associazioni → Nutrizionale (RF_AD_8, RF_NT_1, RF_PZ_3, RF_TT_1, RF_AD_11) | `tests/integration/flussi/associazioni-nutrizionale.test.mjs` | #139 |
| Flusso Stimolazione cognitiva (RF_AD_8, RF_MD_1, RF_PZ_1, RF_PZ_6, RF_MD_4) | `tests/integration/flussi/stimolazione-cognitiva.test.mjs` | #139 |
| Flusso Sospensione (RF_MD_1, RF_MD_5, RF_MD_6, RF_PZ_1) | `tests/integration/flussi/sospensione-piano.test.mjs` | #139 |
| Flusso Questionario informativo (RF_MD_7, RF_MD_9, RF_TT_8, RF_MD_8) | `tests/integration/flussi/questionario-informativo.test.mjs` | #139 |
| Flusso Questionario alimentare (RF_NT_3, RF_PZ_4, RF_NT_2) | `tests/integration/flussi/questionario-alimentare.test.mjs` | #139 |
