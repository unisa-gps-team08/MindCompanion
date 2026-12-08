# Test Execution Report – Test di sistema

| **Riferimento** | C08_TER |
| --- | --- |
| **Versione** | 1.0 |
| **Data** | 08/12/2026 |
| **Test Plan** | C08_TP §6.3 e §7 |
| **Test Case Specification** | C08_TCS §2 |
| **Issue** | #140 |

## 1. Scopo

Il documento registra l'esecuzione dei test di sistema di MindCompanion (C08_TP §6.3): scenari end-to-end eseguiti dai browser, black-box, sui frame del Test Plan il cui esito atteso riguarda l'interfaccia. Le parti dei frame verificabili via API (codici HTTP, stato su MongoDB, cifratura) sono coperte dai test di integrazione elencati in `tests/README.md`.

L'esito atteso di ogni frame è quello della colonna "Esito atteso" di C08_TP §7, con i testi dei messaggi parola per parola. La colonna "Da verificare" delle tabelle ne è solo un promemoria.

## 2. Ambiente di esecuzione

### 2.1 Avvio

L'applicazione si esegue come in produzione, con l'immagine Docker e MongoDB di `compose.yaml` (vedi `docs/environment.md`):

```bash
docker compose up --build --wait
```

L'applicazione è su http://127.0.0.1:3000. Lo schema e il seed vengono applicati all'avvio.

Per ripartire da un database pulito prima di ogni TC:

```bash
docker compose run --rm db-setup node src/db/setup/applica.mjs --reset
```

### 2.2 Browser e dispositivi

| Configurazione | Come si ottiene | Requisito |
| --- | --- | --- |
| Chrome desktop, ultima versione stabile | browser installato | RNF_OPE_1 |
| Secondo browser desktop (Firefox, Safari o Edge), ultima versione stabile | browser installato | RNF_OPE_1 |
| Tablet da 768 px | strumenti per sviluppatori → modalità dispositivo, larghezza 768 px (es. iPad Mini) | RNF_SO_1 |

Tutti i frame si eseguono almeno su Chrome desktop, sul secondo browser desktop e sul tablet.

### 2.3 Rete assente

I frame con interruzione di rete (TC_MD_1.11, TC_MD_4.13, TC_PZ_1.9, TC_TT_8.6, TC_PZ_4.4, TC_NT_1.8) si eseguono così: strumenti per sviluppatori → scheda **Network** → **Offline** (Chrome ed Edge) oppure **Network throttling → Offline** (Firefox), poi di nuovo **No throttling** per ripristinare la rete.

### 2.4 Due utenti contemporanei

TC_TT_8.5 richiede che due tutori agiscano sullo stesso questionario: si usano due finestre separate (una normale e una in incognito, oppure due browser diversi).

## 3. Sigle del TCS e utenti del seed

Tutti gli utenti del seed hanno la password `mindcompanion` (vedi `src/db/setup/README.md`). Medici, nutrizionisti e tutori sono gli stessi in tutti i TC. Le sigle dei pazienti (P01, P02…) cambiano significato da un TC all'altro: la sezione 4 indica per ogni TC quale paziente del seed usare e come prepararlo.

| Sigla | Ruolo | E-mail |
| --- | --- | --- |
| AD | Amministratore | `admin@mindcompanion.test` |
| M01 | Medico | `medico@mindcompanion.test` |
| M02 | Medico | `medico10@mindcompanion.test` |
| N01 | Nutrizionista | `nutrizionista@mindcompanion.test` |
| N02 | Nutrizionista | `nutrizionista10@mindcompanion.test` |
| T01 | Tutore | `tutore@mindcompanion.test` |
| T02 | Tutore | `tutore10@mindcompanion.test` |

I pazienti del seed senza associazioni, da usare come P01–P04, sono:

| E-mail | Nome |
| --- | --- |
| `paziente30@mindcompanion.test` | Margherita Grasso |
| `paziente31@mindcompanion.test` | Nicola Ruggiero |
| `paziente32@mindcompanion.test` | Concetta Farina |
| `paziente2@mindcompanion.test` | Maria Ferrari |

## 4. Preparazione dei dati per TC

Ogni TC parte da un database appena ripristinato (sezione 2.1). Le associazioni si creano come AD da **Elenco utenti → Gestisci associazioni**; piani e questionari si creano dall'interfaccia del ruolo indicato. Si usano solo dati fittizi.

### 4.1 TC_AD_8 – Assegnazione associazioni

- P01 = `paziente30`, senza associazioni.
- Prima di TC_AD_8.4 e TC_AD_8.11: P01 associato a T01.
- Prima di TC_AD_8.12: P01 associato a M01.
- Prima di TC_AD_8.13: P01 associato a N01.
- TC_AD_8.10 richiede che nessun nutrizionista sia registrato: si esegue per ultimo, dopo aver eliminato da AD tutti i nutrizionisti del seed. Se l'eliminazione non è possibile, il frame si registra come "Non eseguito" con il motivo. Al termine si ripristina il database.

### 4.2 TC_MD_1 – Creazione del piano di stimolazione

- P01 = `paziente30`, associato a M01, senza piano.
- P02 = `paziente31`, associato a M02.
- P03 = `paziente32`, associato a M01; M01 gli crea un piano di stimolazione (resta "Attivo").

### 4.3 TC_MD_4 – Revisione del piano di stimolazione

- P01 = `paziente30`, associato a M01; M01 crea un piano con livello 2 e 8 esercizi.
- P02 = `paziente31`, associato a M01, senza piano.
- P03 = `paziente32`, associato a M01; M01 crea un piano e lo sospende.
- P04 = `paziente2`, associato a M02; M02 gli crea un piano (resta "Attivo").

### 4.4 TC_PZ_1 – Svolgimento della sessione di stimolazione

- P01 = `paziente30`, associato a M01; M01 crea un piano "Attivo" (es. livello 2, 5 esercizi).
- P02 = `paziente31`, senza piano.
- P03 = `paziente32`, associato a M01; M01 crea un piano e lo sospende.

È ammessa una sola sessione completata al giorno. Ordine consigliato per P01: TC_PZ_1.4–1.7 nella prima sessione (1.4 e il primo esercizio sbagliato tre volte), TC_PZ_1.8 uscendo dalla stessa sessione; TC_PZ_1.9 e TC_PZ_1.10 in una nuova sessione, completata; infine TC_PZ_1.3, che richiede la sessione di oggi già completata.

### 4.5 TC_TT_8 – Questionario informativo del tutore

- P01 = `paziente30`, associato a M01 e T01; M01 crea e invia il questionario informativo Q01 (stato "Da completare").
- P02 = `paziente31`, associato a T01; nessun questionario informativo inviato.
- P03 = `paziente32`, associato a M01, T01 e T02; M01 crea e invia il questionario informativo Q03.
- Per TC_TT_8.5: T01 apre il modulo di Q03; nell'altra finestra T02 lo compila e lo invia; poi T01 prova a inviarlo.
- I frame TC_TT_8.1, 8.6, 8.7 e 8.8 usano tutti Q01: dopo un invio riuscito (8.1) si ripristina il database e si ripete la preparazione.

### 4.6 TC_PZ_4 – Questionario alimentare del paziente

- P01 = `paziente30`, associato a N01, senza tutori; N01 crea il questionario alimentare Q01 con una domanda obbligatoria a risposta libera, una domanda obbligatoria a scelta multipla e una domanda facoltativa, e lo invia (stato "Da completare").
- P02 = `paziente31`, associato a N01, senza questionari alimentari.
- P03 = `paziente32`, associato a N01, senza tutori; N01 crea e invia il questionario Q03, che P03 compila e invia (stato "Completato").

### 4.7 TC_NT_1 – Creazione del piano alimentare

- P01 = `paziente30`, associato a N01 e T01, senza piano alimentare.
- P02 = `paziente31`, associato a N01; N01 gli crea e pubblica un piano alimentare.
- P04 = `paziente32`, non associato a N01 (eventualmente associato a N02).

## 5. Esecuzione ed esiti

**Esiti possibili** (C08_TP §5): **Pass**, **Fail** oppure **Non eseguito**. "Non eseguito" vale per una funzionalità non ancora su `main` o per una pre-condizione non realizzabile, con il motivo nelle note. Ogni Fail diventa una issue con etichetta `bug`, il cui numero va nella colonna "Bug". Nelle note vanno anche data e, se utile, il nome dello screenshot.

Colonne di esito: **Chrome** = Chrome desktop · **2° browser** = secondo browser desktop (indicare quale nelle note) · **Tablet** = viewport da 768 px.

### 5.1 TC_AD_8 (C08_TP §7.1.1)

| Frame | Da verificare | Chrome | 2° browser | Tablet | Note | Bug |
| --- | --- | --- | --- | --- | --- | --- |
| TC_AD_8.1 | "Associazione creata correttamente."; solo dati anagrafici mostrati | Pass | Pass | Pass | 08/12/2026; 2° browser: Edge; primo tentativo dal pulsante della riga, poi rinominato in "Modifica associazioni" (#213) | |
| TC_AD_8.2 | "Associazione creata correttamente."; solo dati anagrafici mostrati | Pass | Pass | Pass | 08/12/2026 | |
| TC_AD_8.3 | "Associazione creata correttamente."; solo dati anagrafici mostrati | Pass | Pass | Pass | 08/12/2026 | |
| TC_AD_8.4 | "Associazione creata correttamente."; solo dati anagrafici mostrati | Pass | Pass | Pass | 08/12/2026 | |
| TC_AD_8.8 | "Associa" disabilitato senza utente selezionato | Pass | Pass | Pass | 08/12/2026 | |
| TC_AD_8.10 | "Nessun utente registrato con ruolo nutrizionista."; "Utente da associare" e "Associa" disabilitati | Pass | Pass | Pass | 08/12/2026 | |
| TC_AD_8.11 | messaggio di errore del TP per tutore già associato | Pass | Pass | Pass | 08/12/2026 | |
| TC_AD_8.12 | messaggio di errore del TP per medico già associato | Pass | Pass | Pass | 08/12/2026 | |
| TC_AD_8.13 | messaggio di errore del TP per nutrizionista già associato | Pass | Pass | Pass | 08/12/2026 | |

### 5.2 TC_MD_1 (C08_TP §7.2.1)

| Frame | Da verificare | Chrome | 2° browser | Tablet | Note | Bug |
| --- | --- | --- | --- | --- | --- | --- |
| TC_MD_1.2 | "Aggiungi piano stimolazione" assente nella scheda del paziente con piano | Pass | Pass | Pass | 08/12/2026; 2° browser: Edge | |
| TC_MD_1.3 | avviso "Compila correttamente tutti i parametri obbligatori prima di confermare." e campo in rosso con il messaggio del TP | Pass | Pass | Pass | 08/12/2026 | |
| TC_MD_1.7 | come 1.3, con il campo e il messaggio del frame | Pass | Pass | Pass | 08/12/2026 | |
| TC_MD_1.8 | come 1.3, con il campo e il messaggio del frame | Pass | Pass | Pass | 08/12/2026 | |
| TC_MD_1.9 | come 1.3, con il campo e il messaggio del frame | Pass | Pass | Pass | 08/12/2026 | |
| TC_MD_1.10 | come 1.3, con il campo e il messaggio del frame | Pass | Pass | Pass | 08/12/2026 | |
| TC_MD_1.11 | rete assente al salvataggio: messaggio del TP, valori 3 e 10 conservati nel modulo | Pass | Pass | Pass | 08/12/2026; rete Offline dagli strumenti per sviluppatori | |
| TC_MD_1.12 | messaggio di piano creato nello stato "Attivo" | Pass | Pass | Pass | 08/12/2026 | |

### 5.3 TC_MD_4 (C08_TP §7.2.2)

| Frame | Da verificare | Chrome | 2° browser | Tablet | Note | Bug |
| --- | --- | --- | --- | --- | --- | --- |
| TC_MD_4.2 | "Nessun piano di stimolazione attivo o sospeso"; "Modifica piano di stimolazione" non raggiungibile | Pass | Pass | Pass | 08/12/2026; 2° browser: Edge | |
| TC_MD_4.3 | piano sospeso: "Modifica piano di stimolazione" non disponibile, "Riattiva piano" e avviso del flusso 4.a1 | Pass | Pass | Pass | 08/12/2026 | |
| TC_MD_4.4 | "Esci senza salvare": modifiche scartate, scheda con livello 2 e 8 esercizi | Pass | Pass | Pass | 08/12/2026 | |
| TC_MD_4.9 | avviso "Compila correttamente tutti i parametri obbligatori prima di salvare." e campo esercizi in rosso con il messaggio del TP | Pass | Pass | Pass | 08/12/2026 | |
| TC_MD_4.10 | come 4.9, con il messaggio del frame | Pass | Pass | Pass | 08/12/2026 | |
| TC_MD_4.11 | come 4.9, con il messaggio del frame | Pass | Pass | Pass | 08/12/2026 | |
| TC_MD_4.12 | come 4.9, con il messaggio del frame | Pass | Pass | Pass | 08/12/2026 | |
| TC_MD_4.13 | rete assente: "Errore di connessione: salvataggio fallito, piano invariato.", valori conservati | Pass | Pass | Pass | 08/12/2026; rete Offline dagli strumenti per sviluppatori | |
| TC_MD_4.14 | finestra "Piano aggiornato correttamente" con il riepilogo del TP; "OK" riporta alla scheda | Pass | Pass | Pass | 08/12/2026 | |

### 5.4 TC_PZ_1 (C08_TP §7.2.3)

| Frame | Da verificare | Chrome | 2° browser | Tablet | Note | Bug |
| --- | --- | --- | --- | --- | --- | --- |
| TC_PZ_1.1 | "Nessun piano di stimolazione" con il testo del TP; nessun "Inizia sessione" | Pass | Pass | Pass | 08/12/2026; 2° browser: Edge | |
| TC_PZ_1.2 | "Piano sospeso" con il testo del TP; nessun "Inizia sessione" | Pass | Pass | Pass | 08/12/2026 | |
| TC_PZ_1.3 | "Hai già completato la sessione di oggi" con il testo del TP | Pass | Pass | Pass | 08/12/2026 | |
| TC_PZ_1.4 | "Conferma" disabilitato finché non si seleziona un'opzione | Pass | Pass | Pass | 08/12/2026 | |
| TC_PZ_1.5 | "Suggerimento (Aiuto 1 di 2):" con frase del catalogo empatico, titolo "Secondo tentativo", nessun suono né messaggio punitivo | Pass | Pass | Pass | 08/12/2026 | |
| TC_PZ_1.6 | "Suggerimento (Aiuto 2 di 2):", titolo "Terzo tentativo", nessun suono né messaggio punitivo | Pass | Pass | Pass | 08/12/2026 | |
| TC_PZ_1.7 | aiuti esauriti: messaggio empatico del catalogo ed esercizio successivo | Pass | Pass | Pass | 08/12/2026 | |
| TC_PZ_1.8 | finestra "Vuoi uscire dalla sessione?" con testo e pulsanti del TP; dopo "Conferma uscita" area personale con il pulsante utilizzabile | Pass | Pass | Pass | 08/12/2026; la sessione interrotta non si riprende e "Inizia sessione" ne avvia una nuova, come previsto da UC_PZ_1 5.a4 | |
| TC_PZ_1.9 | rete assente: "Connessione interrotta, risposte confermate salvate", poi "Connessione ristabilita: riprendi dall'esercizio corrente", "Riprova", ripresa dal primo esercizio non confermato | Pass | Pass | Pass | 08/12/2026; rete Offline dagli strumenti per sviluppatori | |
| TC_PZ_1.10 | messaggio del catalogo dopo ogni risposta corretta; "Sessione completata correttamente", "I tuoi risultati sono stati salvati nello storico." e punteggio | Pass | Pass | Pass | 08/12/2026 | |

### 5.5 TC_TT_8 (C08_TP §7.3.1)

| Frame | Da verificare | Chrome | 2° browser | Tablet | Note | Bug |
| --- | --- | --- | --- | --- | --- | --- |
| TC_TT_8.1 | "Questionario completato il gg/mm/aaaa. Le risposte non sono più modificabili." con i campi in sola lettura; risposte visibili al medico | Pass | Pass | Pass | 08/12/2026; 2° browser: Edge | |
| TC_TT_8.2 | come 8.1, con la nota facoltativa vuota | Pass | Pass | Pass | 08/12/2026 | |
| TC_TT_8.4 | "Compila Questionario Medico" assente nella pagina "Questionari" di P02 | Pass | Pass | Pass | 08/12/2026 | |
| TC_TT_8.5 | "Il questionario è già stato completato" e modulo in sola lettura con le risposte del primo tutore | Pass | Pass | Pass | 08/12/2026; al secondo tutore compare anche il riquadro verde "Questionario completato il …" in alto, mentre il messaggio "già completato" è solo in fondo alla pagina | |
| TC_TT_8.6 | rete assente durante l'invio: disconnessione segnalata, bozza conservata e ripristinata al ritorno della rete, stato "Da completare" | Pass | Pass | Pass | 08/12/2026; rete Offline dagli strumenti per sviluppatori | |
| TC_TT_8.7 | campi in rosso ("Questa risposta è obbligatoria." / "Scegli una risposta.") e "Il questionario non è stato inviato: 3 risposte da correggere." | Pass | Pass | Pass | 08/12/2026 | |
| TC_TT_8.8 | campo data in rosso con "Inserisci una data valida (GG/MM/AAAA)." e "Il questionario non è stato inviato: 1 risposta da correggere." | Pass | Pass | Pass | 08/12/2026 | |

### 5.6 TC_PZ_4 (C08_TP §7.3.2)

| Frame | Da verificare | Chrome | 2° browser | Tablet | Note | Bug |
| --- | --- | --- | --- | --- | --- | --- |
| TC_PZ_4.1 | "Compila questionario alimentare" assente senza questionario | Pass | Pass | Pass | 08/12/2026; 2° browser: Edge | |
| TC_PZ_4.2 | questionario completato in sola lettura, solo "Torna alla home", nessun "Conferma e Invia" | Pass | Pass | Pass | 08/12/2026 | |
| TC_PZ_4.3 | finestra "Conferma uscita" con testo e pulsanti del TP; riaprendo, bozza ripristinata | Pass | Pass | Pass | 08/12/2026 | |
| TC_PZ_4.4 | rete assente: avviso "Sei offline…", "Servizio non raggiungibile…" all'invio, poi "Bozza salvata alle hh:mm." | Pass | Pass | Pass | 08/12/2026; rete Offline dagli strumenti per sviluppatori | |
| TC_PZ_4.5 | "Il questionario non è stato inviato: 2 risposte da correggere.", messaggi in rosso sotto le due domande, cursore sul primo campo da correggere | Pass | Pass | Pass | 08/12/2026 | |
| TC_PZ_4.7 | conferma "Questionario completato il gg/mm/aaaa…" in sola lettura; "Compila questionario alimentare" non compare più; N01 lo vede tra i "Completati" | Pass | Pass | Pass | 08/12/2026 | |

### 5.7 TC_NT_1 (C08_TP §7.4.1)

| Frame | Da verificare | Chrome | 2° browser | Tablet | Note | Bug |
| --- | --- | --- | --- | --- | --- | --- |
| TC_NT_1.1 | scheda di P04 con "Accesso negato: il paziente non è associato al tuo profilo." | Pass | Pass | Pass | 08/12/2026; 2° browser: Edge; scheda aperta digitando l'indirizzo | |
| TC_NT_1.2 | scheda di P02 con solo "Apri piano alimentare", nessun "Crea piano alimentare" | Pass | Pass | Pass | 08/12/2026 | |
| TC_NT_1.3 | "Annulla": scheda con "Il paziente non ha ancora un piano alimentare."; modulo vuoto alla riapertura | Pass | Pass | Pass | 08/12/2026 | |
| TC_NT_1.4 | "Il piano non è stato pubblicato: 1 punto da correggere." con il messaggio del TP | Pass | Pass | Pass | 08/12/2026 | |
| TC_NT_1.5 | come 1.4; scheda di Lunedì aperta e "Colazione di lunedì" in rosso | Pass | Pass | Pass | 08/12/2026 | |
| TC_NT_1.6 | alimento e porzione limitati a 200 caratteri | Pass | Pass | Pass | 08/12/2026 | |
| TC_NT_1.7 | raccomandazioni limitate a 2000 caratteri | Pass | Pass | Pass | 08/12/2026 | |
| TC_NT_1.8 | rete assente: "Servizio non raggiungibile, controlla la connessione e riprova.", dati conservati, pubblicazione riuscita al ritorno della rete | Pass | Pass | Pass | 08/12/2026; rete Offline dagli strumenti per sviluppatori | |
| TC_NT_1.9 | "Piano alimentare pubblicato." con testo e "Torna ai pazienti"; scheda con "Apri piano alimentare"; piano visibile da P01 e T01 | Pass | Pass | Pass | 08/12/2026 | |

### 5.8 Controllo degli accessi per ruolo (RNF_FUN_3)

Autenticato con ogni ruolo, si apre direttamente l'indirizzo della home degli altri ruoli. Esito atteso: la pagina non è raggiungibile (rifiuto o reindirizzamento alla propria area).

| Ruolo autenticato | `/amministratore` | `/medico` | `/nutrizionista` | `/tutore` | `/paziente` | Note | Bug |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Amministratore | — | Pass | Pass | Pass | Pass | 08/12/2026; reindirizzato alla propria area | |
| Medico | Pass | — | Pass | Pass | Pass | 08/12/2026; reindirizzato alla propria area | |
| Nutrizionista | Pass | Pass | — | Pass | Pass | 08/12/2026; reindirizzato alla propria area | |
| Tutore | Pass | Pass | Pass | — | Pass | 08/12/2026; reindirizzato alla propria area | |
| Paziente | Pass | Pass | Pass | Pass | — | 08/12/2026; reindirizzato alla propria area | |
| Non autenticato | Pass | Pass | Pass | Pass | Pass | 08/12/2026; reindirizzato al login | |

## 6. Riepilogo

| TC | Frame | Pass | Fail | Non eseguiti | Bug aperti |
| --- | --- | --- | --- | --- | --- |
| TC_AD_8 | 9 | 9 | 0 | 0 | 0 |
| TC_MD_1 | 8 | 8 | 0 | 0 | 0 |
| TC_MD_4 | 9 | 9 | 0 | 0 | 0 |
| TC_PZ_1 | 10 | 10 | 0 | 0 | 0 |
| TC_TT_8 | 7 | 7 | 0 | 0 | 0 |
| TC_PZ_4 | 6 | 6 | 0 | 0 | 0 |
| TC_NT_1 | 9 | 9 | 0 | 0 | 0 |
| RNF_FUN_3 | 6 | 6 | 0 | 0 | 0 |
| **Totale** | **64** | **64** | **0** |  **0** | **0** |
