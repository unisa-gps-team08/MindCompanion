# Schema e seed condivisi del database

Questa cartella definisce la struttura del database e i dati fittizi comuni a
tutto il team. È versionata su Git: chi la modifica la condivide con tutti.

| Percorso                   | Contenuto                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------- |
| `schema/<collezione>.json` | Validatore `$jsonSchema` e indici di una collezione.                                  |
| `seed/<collezione>.json`   | Documenti fittizi della collezione, in Extended JSON (`{"$oid": …}`, `{"$date": …}`). |
| `applica.mjs`              | Script che applica schema e seed al database di `MONGODB_URI`.                        |

## Collezioni

Lo schema copre tutte le entity del class diagram ristrutturato (SDD 4.2). Le
composizioni sono incorporate nel documento del contenitore.

| Collezione             | Entity                                   | Incorporati                  | Riferimenti                                    |
| ---------------------- | ---------------------------------------- | ---------------------------- | ---------------------------------------------- |
| `utenti`               | Utente, Medico, Paziente (campo `ruolo`) | —                            | Paziente → `medico`, `nutrizionista`, `tutori` |
| `pianiStimolazione`    | PianoStimolazione                        | —                            | `paziente` (al massimo un piano)               |
| `sessioniStimolazione` | SessioneStimolazione                     | Esercizio, RispostaEsercizio | `paziente`, `piano` (null se eliminato)        |
| `questionari`          | Questionario (campo `tipo`)              | domande                      | `autore`, `paziente`, `destinatari`            |
| `pianiAlimentari`      | PianoAlimentare                          | Pasto                        | `paziente` (al massimo un piano)               |
| `centri`               | Centro                                   | Attivita                     | `amministratore`                               |
| `sessioniAccesso`      | SessioneAccesso (tecnica, per il login)  | —                            | `utente`                                       |

Le associazioni del paziente con medico, nutrizionista e tutori stanno nel
documento del paziente, come nel class diagram: `medico` e `nutrizionista`
ammettono un solo riferimento, quindi la coppia paziente–figura non può
ripetersi. Per `tutori`, RF_AD_8 aggiunge i riferimenti senza duplicati
(`$addToSet`).

## Dati sanitari cifrati

Il Servizio Crittografia (`src/db/crittografia.ts`) cifra i dati sanitari con
AES-256-GCM e li salva come `enc:v1:` seguito dai dati in base64.

- Nello schema, `campiCifrati` elenca i campi sanitari di una collezione. Il
  validatore accetta solo valori con il prefisso `enc:v1:`, quindi un dato in
  chiaro viene rifiutato dal database.
- Nel seed i campi sanitari si scrivono in chiaro: `applica.mjs` li cifra prima
  di inserirli.
- La chiave è `CHIAVE_CIFRATURA` (32 byte in base64), obbligatoria in
  produzione. In sviluppo, se manca, app e seed usano la stessa chiave derivata
  fissa: non serve configurare niente.
- Sono già cifrati i campi di `pianiAlimentari` e `sessioniStimolazione` (`punteggio` e `esercizi.risposte`, serializzati in JSON). I questionari si aggiungono, con `campiCifrati`, quando vengono implementati.

## Come si aggiorna il database

Docker Compose esegue `applica.mjs` nel servizio `db-setup` a ogni
`docker compose up`, prima di avviare l'app. Dopo un `git pull` basta quindi
riavviare i servizi.

| Azione                                         | Comando                                                                  | Risultato                                                                                                          |
| ---------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Riapplicare schema e seed con i servizi accesi | `docker compose run --rm db-setup`                                       | Aggiorna validatori e indici e riporta i documenti del seed alla versione dei file. Gli altri dati locali restano. |
| Ripartire da zero                              | `docker compose run --rm db-setup node src/db/setup/applica.mjs --reset` | Cancella tutto il database locale, poi applica schema e seed.                                                      |
| Fuori da Docker                                | `pnpm db:seed` (o `pnpm db:setup`), oppure `pnpm db:reset`               | Usa il database indicato da `MONGODB_URI` nella shell.                                                             |

Se l'URI è in `.env.local`, caricalo esplicitamente dalla radice del progetto
con `node --env-file=.env.local src/db/setup/applica.mjs`.

## Utenti del seed

Tutti hanno la password fittizia `mindcompanion`, valida solo in locale.

| E-mail                             | Ruolo                                                |
| ---------------------------------- | ---------------------------------------------------- |
| `admin@mindcompanion.test`         | AMMINISTRATORE                                       |
| `medico@mindcompanion.test`        | MEDICO                                               |
| `nutrizionista@mindcompanion.test` | NUTRIZIONISTA                                        |
| `tutore@mindcompanion.test`        | TUTORE                                               |
| `paziente@mindcompanion.test`      | PAZIENTE, associato a medico, nutrizionista e tutore |
| `paziente2@mindcompanion.test`     | PAZIENTE, senza associazioni                         |

Il seed contiene anche, per il primo paziente, un piano di stimolazione attivo, otto sessioni di stimolazione distribuite su tre settimane (sette completate e una interrotta) e un piano alimentare con cinque pasti, oltre al centro "Il Girasole" di Nocera Inferiore con due attività.

## Regole

- Una collezione nuova si aggiunge con un file in `schema/` e, se servono dati,
  uno in `seed/` con lo stesso nome.
- Schema e model Mongoose (`src/db/models/`) descrivono la stessa collezione:
  si modificano insieme, nella stessa PR, e seguono il class diagram.
- Gli `_id` del seed sono fissi, così i riferimenti tra documenti (es.
  `medico` del paziente) restano validi per tutti. Non cambiarli.
- I dati sanitari si scrivono in chiaro nel seed e si elencano in
  `campiCifrati` dello schema: li cifra lo script.
- Solo dati fittizi: e-mail su dominio `.test`, codici fiscali inventati.
