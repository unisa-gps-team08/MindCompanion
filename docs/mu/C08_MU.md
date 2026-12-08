![Logo MindCompanion](images/fig_01.png)

# Manuale Utente

| **Riferimento** | C08_MDU |
| --- | --- |
| **Versione** | 0.1 |
| **Data** | 07/12/2026 |
| **Destinatario** | RSA; Cooperative; Enti Pubblici; |
| **Presentato da** | Gianluca Scisciolo, Gabriele Santoro, Francesco Rao |
| **Approvato da** |  |

---

## Revision History

| **Data** | **Versione** | **Descrizione** | **Autori** |
| :---: | :---: | :---: | :---: |
| 07/12/2026 | 0.1 | Creazione manuale di utilizzo | Gaetano Frati |

| **Nominativo** | **Ruolo** |
| :---: | :---: |
| Gabriele Santoro | Project Manager |
| Francesco Rao | Project Manager |
| Gianluca Scisciolo | Project Manager |
| Gaetano Frati | Team Member |
| David De Pascale | Team Member |
| Massimo Giudice | Team Member |
| Antonio Bassano | Team Member |
| Luigi Alessio Pascarella | Team Member |
| Angelo Rainone | Team Member |
| Antonello Laudato | Team Member |

## Indice

- [1. Introduzione](#1-introduzione-e-funzioni-comuni-a-tutti-gli-utenti)
  - [Amministratore](#amministratore)
  - [Paziente](#paziente)
  - [Tutore](#tutore)
  - [Nutrizionista](#nutrizionista)
  - [Medico](#medico)
  - [Panoramica delle interfacce della piattaforma](#panoramica-delle-interfacce-della-piattaforma)
    - [1. Schermata di accesso (Login)](#1-schermata-di-accesso-login)
    - [Struttura dell'Area Riservata (Barra laterale, Barra superiore e Menu Utente)](#struttura-dellarea-riservata-barra-laterale-barra-superiore-e-menu-utente)
    - [Paziente](#paziente-1)
    - [Tutore](#tutore-1)
    - [Nutrizionista](#nutrizionista-1)
    - [Medico](#medico-1)
    - [Amministratore](#amministratore-1)

---

# 1. Introduzione e funzioni comuni a tutti gli utenti

**MindCompanion** è una piattaforma web progettata per supportare il percorso di prevenzione, monitoraggio e gestione del decadimento cognitivo, mettendo in comunicazione pazienti, tutori, medici, nutrizionisti e amministratori in un ambiente unico e profilato.

Ogni utente dispone di un account associato a uno specifico ruolo e può accedere esclusivamente alle sezioni e ai dati di propria competenza. Tutte le tipologie di utente condividono le seguenti operazioni di base:

- **Accesso (Login):** l'utente inserisce la propria e-mail e la propria password nella schermata di accesso. Una volta autenticato, il sistema lo reindirizza automaticamente alla propria area riservata.

- **Cambio password obbligatorio al primo accesso:** quando si accede per la prima volta con la password temporanea generata dall'amministratore, la piattaforma richiede obbligatoriamente di impostare una nuova password personale. La nuova password deve avere una lunghezza compresa tra **8 e 16 caratteri** ed essere diversa da quella attuale.

- **Cambio password volontario e Logout:** in qualsiasi momento, cliccando sul proprio profilo nella parte inferiore della barra laterale, l'utente può aprire la schermata **Cambia password** per aggiornare le proprie credenziali oppure selezionare **Esci** per terminare la sessione in sicurezza.

## Amministratore

L'Amministratore gestisce gli account della piattaforma e i legami operativi tra i pazienti e le figure che li seguono (medici, nutrizionisti e tutori). Nel rispetto della riservatezza sanitaria, l'amministratore visualizza **esclusivamente i dati anagrafici** degli utenti e non ha accesso ai dati clinici, ai piani o alle risposte dei questionari.

All'interno dell'**Area Amministratore** (sezione **Gestione Utenti**), l'amministratore può:

- **Consultare, cercare e filtrare l'elenco degli utenti:** visualizzare la lista completa degli utenti registrati con i relativi dati anagrafici (nome, cognome, e-mail, codice fiscale, data di nascita e ruolo), effettuare ricerche testuali per nome, cognome, codice fiscale o e-mail e filtrare l'elenco per singolo ruolo.

- **Registrare un nuovo utente:** accedere alla pagina **Aggiungi nuovo utente**, selezionare il ruolo (*Paziente*, *Medico*, *Nutrizionista* o *Tutore*) e compilare i dati anagrafici richiesti. Al salvataggio il sistema crea l'account e genera automaticamente una password temporanea casuale.

- **Esportare e consegnare le credenziali iniziali:** subito dopo la creazione di un nuovo utente, aprire una vista stampabile (stampabile o salvabile come PDF dal browser) riportante indirizzo e-mail e password temporanea da consegnare all'interessato. Per motivi di sicurezza, la password temporanea viene mostrata una sola volta e non viene mai conservata in chiaro dal sistema.

- **Modificare un account esistente:** aprire la schermata **Modifica utente** dalla riga dell'utente interessato per aggiornare i dati anagrafici.

- **Eliminare un utente:** rimuovere definitivamente un account dal sistema tramite il pulsante di eliminazione, previa conferma esplicita nella finestra di dialogo.

- **Gestire le associazioni dei pazienti:** per assegnare una nuova figura di supporto premere **Gestisci associazioni** in alto nell'Elenco utenti e scegliere il paziente; per sostituire o rimuovere le figure già associate premere **Modifica associazioni** nella riga del paziente. In entrambi i casi si scelgono gli utenti già presenti in piattaforma, nel rispetto dei limiti:

  - al massimo **un Medico**;

  - al massimo **un Nutrizionista**;

  - **zero o più Tutori** (un tutore può seguire uno o più pazienti; l'assenza temporanea di una figura è consentita). La rimozione di un'associazione interrompe il legame tra gli utenti senza cancellarne gli account.

## **Paziente**

L'**Area Paziente** è progettata con un'interfaccia semplice, ad alto contrasto e con caratteri ad alta leggibilità, così da consentire lo svolgimento autonomo delle attività quotidiane e l'avvio immediato della sessione di esercizi dalla schermata iniziale.

All'interno della piattaforma, il paziente può:

- **Avviare e svolgere la sessione di stimolazione cognitiva (*Sessione Esercizi*):** dalla schermata principale visualizza subito lo stato del proprio piano (sessione giornaliera disponibile con indicazione del livello e del numero di esercizi, sessione già avviata da riprendere, sessione giornaliera già completata, piano sospeso oppure non ancora assegnato).

  - Premendo il pulsante di avvio, il sistema genera e propone esercizi personalizzati (su memoria, attenzione e linguaggio) calibrati sul livello impostato dal medico.

  - Negli esercizi di memoria è prevista una fase preliminare di memorizzazione prima della risposta.

  - **Aiuto progressivo e feedback gentile:** se il paziente commette un errore, la piattaforma non mostra messaggi punitivi né segnali invasivi, ma fornisce messaggi empatici e fino a **2 aiuti progressivi**; se dopo il secondo aiuto la risposta rimane errata, il sistema passa automaticamente all'esercizio successivo.

  - **Salvataggio continuo e ripresa della sessione:** ogni risposta confermata viene salvata immediatamente. In caso di uscita volontaria o di interruzione momentanea della connessione, gli esercizi già svolti non vengono persi e il paziente può riprendere la sessione dal punto raggiunto fino alla schermata finale di conclusione.

- **Consultare lo storico e l'andamento personale (*Storico e Andamento*):** visualizzare l'elenco delle sessioni completate, i punteggi ottenuti e l'andamento nel tempo. Selezionando una singola sessione dall'elenco è possibile aprire il **Dettaglio sessione** per rivedere gli esercizi affrontati e le risposte fornite.

- **Consultare il proprio piano alimentare (*Piano Alimentare*):** prendere visione della dieta assegnata dal nutrizionista scegliendo tra la **vista giornaliera** (selezionando il singolo giorno della settimana per visualizzare colazione, pranzo, cena e spuntini con alimenti e porzioni) e la **vista settimanale**, insieme alle eventuali raccomandazioni idriche e nutrizionali.

- **Compilare i questionari ricevuti direttamente:** se il paziente non ha tutori associati e il nutrizionista (o il medico) gli invia un questionario, nella schermata principale compare il collegamento dedicato per aprirlo. Il paziente può compilare le risposte, **salvare una bozza** per riprendere in seguito (le bozze sono visibili solo a chi le compila) ed effettuare l'**invio definitivo**, verificato dal sistema prima della trasmissione.

## **Tutore**

Il Tutore affianca uno o più pazienti a lui associati dall'amministratore, monitorandone i progressi e supportandoli nella compilazione dei questionari richiesti dai professionisti sanitari.

All'interno dell'**Area Tutore** (sezione **I miei pazienti**), il tutore può:

- **Visualizzare e cercare i pazienti associati:** consultare l'elenco dei pazienti affidati, cercarli rapidamente e aprire la **Scheda paziente** per visualizzarne i dati anagrafici e accedere alle diverse aree operative.

- **Monitorare l'andamento delle sessioni di stimolazione (*Visualizza andamento paziente*):** consultare lo storico delle sessioni svolte dal paziente, i punteggi ottenuti, la frequenza delle attività e il livello di difficoltà del piano assegnato, così da rimanere costantemente aggiornato sull'andamento del percorso.

- **Consultare il piano alimentare del paziente (*Apri piano alimentare*):** visualizzare la dieta elaborata dal nutrizionista sia in **formato giornaliero** sia in **formato settimanale**, completa di pasti (colazione, pranzo, cena e spuntini), alimenti, porzioni e raccomandazioni idriche e nutrizionali.

- **Compilare e inviare i questionari del paziente (*Apri questionari*):** accedere ai questionari **medici (informativi)** inviati dal medico e ai questionari **alimentari** inviati dal nutrizionista per quel paziente.

  - Durante la compilazione è possibile **salvare una bozza** in qualsiasi momento: le bozze sono visibili esclusivamente a chi le sta compilando e vengono preservate anche in caso di caduta della connessione.

  - Completati i campi obbligatori, il tutore può effettuare l'**invio definitivo** (validato automaticamente dal sistema).

  - Qualora al paziente siano associati più tutori, il questionario viene recapitato a tutti; il primo invio definitivo da parte di uno dei tutori rende il questionario completato e chiuso per tutti gli altri.

  - Per i questionari già completati è possibile verificarne lo stato e consultare il riepilogo.

## **Nutrizionista**

Il Nutrizionista si occupa della gestione alimentare dei pazienti a lui associati, raccogliendo le informazioni nutrizionali necessarie tramite questionari e redigendo piani alimentari personalizzati.

All'interno dell'**Area Nutrizionista** (sezione **I miei pazienti**), il nutrizionista può:

- **Visualizzare e cercare i pazienti associati:** consultare esclusivamente l'elenco dei pazienti a lui assegnati dall'amministratore, cercarli e aprire la **Scheda paziente**, dove sono riportati i dati anagrafici e gli eventuali tutori associati.

- **Creare e inviare questionari alimentari (*Questionari alimentari*):** creare un nuovo questionario personalizzato inserendo domande a risposta aperta o a scelta multipla (indicando se ciascuna domanda è obbligatoria o facoltativa) e inviarlo per la compilazione. Se il paziente ha uno o più tutori associati, il questionario viene inviato a tutti i tutori; in assenza di tutori, viene inviato direttamente al paziente.

- **Consultare le risposte definitive dei questionari alimentari:** visionare, dalla scheda del paziente o dalla sezione dedicata ai questionari, le risposte definitive inviate dal tutore o dal paziente (ad esempio su abitudini alimentari, preferenze, allergie o intolleranze). Le bozze non ancora inviate restano riservate a chi le compila.

- **Creare un piano alimentare (*Crea piano alimentare*):** per i pazienti ancora sprovvisti di piano, redigere la dieta strutturata su tutti i **sette giorni della settimana** (da lunedì a domenica), specificando per ciascun pasto (**Colazione**, **Pranzo**, **Cena** e **Spuntini**) gli alimenti e le relative porzioni, e inserendo eventuali **raccomandazioni idriche** e **raccomandazioni nutrizionali**.

- **Consultare, modificare ed eliminare il piano alimentare (*Apri piano alimentare*):** visualizzare il piano attualmente assegnato (in vista giornaliera o settimanale), aggiornarlo periodicamente in base ai riscontri del paziente o del tutore, oppure eliminarlo previa conferma esplicita.

## **Medico**

Il Medico supervisiona il percorso cognitivo dei pazienti a lui associati, definendo e calibrando i piani di stimolazione cognitiva e monitorandone i risultati nel tempo.

All'interno dell'**Area Medico** (sezione **I miei pazienti**), il medico può:

- **Visualizzare e cercare i pazienti associati:** consultare esclusivamente i pazienti a lui associati dall'amministratore, cercarli (ad esempio per nominativo o codice fiscale) e aprire la **Scheda paziente**, che riporta i dati anagrafici, gli eventuali tutori associati e i riquadri dedicati a piano di stimolazione, andamento e questionari.

- **Creare, inviare e consultare questionari informativi (*Questionari informativi*):** predisporre questionari informativi personalizzati (con domande aperte o a scelta multipla, obbligatorie o facoltative) e inviarli ai tutori associati al paziente oppure, in assenza di tutori, direttamente al paziente. Una volta inviato definitivamente, il medico può consultare le risposte raccolte (senza accedere a eventuali bozze non inviate) per orientare le decisioni cliniche.

- **Creare un piano di stimolazione cognitiva:** assegnare al paziente un piano personalizzato definendo due parametri fondamentali:

  - **Livello di difficoltà**, compreso tra **1 e 5** (*1 – Iniziale*, *2 – Base*, *3 – Intermedio*, *4 – Avanzato*, *5 – Esperto*);

  - **Numero di esercizi per sessione**, compreso tra **5 e 20**. Al salvataggio il piano diventa immediatamente attivo per le sessioni del paziente.

- **Modificare, sospendere, riattivare ed eliminare il piano di stimolazione:** gestire l'intero ciclo di vita del piano direttamente dalla scheda del paziente:

  - **Modifica / Revisione:** ricalibrare il livello di difficoltà e il numero di esercizi in base all'andamento clinico;

  - **Sospensione:** sospendere temporaneamente il piano quando necessario (il paziente visualizza lo stato di sospensione e non può avviare nuove sessioni);

  - **Riattivazione:** riattivare un piano sospeso quando il paziente viene ritenuto nuovamente idoneo;

  - **Eliminazione:** rimuovere definitivamente il piano di stimolazione previa conferma.

- **Monitorare l'andamento del paziente (*Visualizza andamento paziente*):** consultare lo storico e gli indicatori delle attività svolte a domicilio — tra cui i punteggi ottenuti nelle sessioni, il numero complessivo di sessioni svolte, la frequenza nel tempo e il livello di difficoltà assegnato — per valutare i progressi tra una visita e l'altra e intervenire tempestivamente sul piano terapeutico.

## Panoramica delle interfacce della piattaforma

Indipendentemente dal ruolo assegnato, tutti gli utenti di **MindCompanion** condividono un insieme di schermate e componenti di navigazione progettati per garantire coerenza visiva, usabilità su PC e tablet e sicurezza negli accessi.

### **1. Schermata di accesso (Login)**

È il punto di ingresso alla piattaforma. Si presenta come una scheda centrata che riporta il marchio **MindCompanion** e i campi per inserire **e-mail** e **password** (dotato del comando per mostrare o nascondere i caratteri digitati). In caso di credenziali errate o problemi di connessione, la schermata mostra un messaggio di avviso chiaro direttamente sopra o in corrispondenza del modulo, senza esporre dettagli tecnici.

![Schermata di accesso (Login)](images/fig_02.png)

### **Struttura dell'Area Riservata (Barra laterale, Barra superiore e Menu Utente)**

Una volta effettuato l'accesso, ogni utente opera all'interno di un'area riservata strutturata in tre elementi persistenti:

- **Barra laterale di navigazione (Sidebar):** collocata sul lato sinistro e richiudibile per ampliare lo spazio di lettura. Mostra in alto il logo di MindCompanion, nella parte centrale le sole voci di menu abilitate per il proprio ruolo e in fondo il **Menu Utente** (con avatar a iniziali, nome, cognome e ruolo), dal quale è possibile aprire **Cambia password** o effettuare il logout tramite **Esci**.

- **Barra superiore con percorso di navigazione (Breadcrumb):** fissata nella parte superiore della pagina, contiene il pulsante per aprire o chiudere la barra laterale e il percorso gerarchico della schermata attiva (ad esempio *Area Paziente› Sessione Esercizi*), permettendo di orientarsi facilmente e tornare ai livelli precedenti con un clic.

- **Messaggi di stato, conferme e notifiche:** l'intera piattaforma utilizza banner informativi e di errore coerenti (con pulsante **Riprova** in caso di problemi temporanei di rete), finestre di dialogo di conferma prima delle operazioni critiche (come eliminazioni o uscite da attività in corso) e notifiche a comparsa (*toast*) per confermare il buon esito delle modifiche.

![Struttura dell'Area Riservata (Barra laterale, Barra superiore e Menu Utente)](images/fig_03.png)

![Struttura dell'Area Riservata (Barra laterale, Barra superiore e Menu Utente)](images/fig_04.png)

### **Paziente**

- **Home dell'Area Paziente:** interfaccia essenziale progettata per persone anziane o con difficoltà cognitive, con testi grandi, alto contrasto e un'unica azione principale in evidenza. Una grande scheda centrale indica lo stato della sessione giornaliera (pronta da avviare, in corso da riprendere, completata, sospesa o non ancora assegnata) con il pulsante diretto di avvio; sotto di essa compaiono solo i collegamenti essenziali (*Storico e Andamento*, *Piano Alimentare* ed eventualmente *Compila questionario alimentare* quando presente).

- **Interfaccia della Sessione di Stimolazione Cognitiva:** strutturata per guidare il paziente passo dopo passo senza sovraccarico visivo. Comprende:

  - la **barra di stato in alto**, che mostra l'avanzamento (*Esercizio X di Y* con barra di progresso), l'area cognitiva e il livello;

  - l'eventuale schermata di **fase di memorizzazione** (per gli esercizi di memoria) prima della domanda;

  - la **scheda dell'esercizio** con opzioni ben distanziate e il pulsante **Conferma**;

  - il riquadro degli **aiuti progressivi** e dei feedback incoraggianti in caso di errore, oltre ad avvisi automatici di salvataggio in caso di calo della connessione e a una finestra di conferma se si sceglie di interrompere la sessione.

- **Storico, Andamento e Dettaglio Sessione:** riepilogo chiaro delle sessioni completate con i relativi punteggi e schermata di approfondimento per singola sessione, dove il paziente può rivedere gli esercizi svolti e le risposte date.

![Paziente](images/fig_05.png)

![Paziente](images/fig_06.png)

### **Tutore**

- **Elenco e Scheda del Paziente Associato:** la schermata iniziale elenca i pazienti affidati al tutore con funzione di ricerca. Selezionando un paziente si apre la **Scheda paziente**, che riporta i dati anagrafici e tre riquadri di accesso rapido alle sezioni principali: **Questionari**, **Andamento paziente** e **Piano alimentare**.

- **Interfaccia di Compilazione del Questionario (Medico e Alimentare):** presenta le domande predisposte dal medico o dal nutrizionista evidenziando i campi obbligatori. Include l'indicatore di **salvataggio automatico e manuale della bozza** (che garantisce il recupero integrale delle risposte in caso di chiusura o perdita di connessione), il controllo di validazione all'invio definitivo e la visualizzazione in sola lettura una volta che il questionario risulta completato.

- **Andamento del Paziente e Piano Alimentare:** consentono al tutore di consultare, rispettivamente, la dashboard completa di indicatori, grafico e storico delle sessioni svolte dal paziente e il piano alimentare assegnato in vista giornaliera o settimanale.

![Tutore](images/fig_07.png)

![Tutore](images/fig_08.png)

![Tutore](images/fig_09.png)

### **Nutrizionista**

- **Scheda Paziente Nutrizionale:** riunisce in un'unica vista i dati anagrafici del paziente, gli eventuali tutori associati, il pulsante contestuale per **creare** o **aprire il piano alimentare**, il riquadro con le risposte dell'ultimo questionario alimentare completato e il riepilogo dei **Questionari alimentari**.

- **Creazione e Modifica del Piano Alimentare:** interfaccia organizzata tramite schede per tutti i sette giorni della settimana (*Lunedì–Domenica*) oppure vista giornaliera. Per ciascun giorno permette di compilare i quattro pasti (**Colazione**, **Pranzo**, **Cena**, **Spuntini**) inserendo alimenti e porzioni, e di completare i campi dedicati alle **Raccomandazioni idriche** e alle **Raccomandazioni nutrizionali**. Dalla schermata di visualizzazione del piano il nutrizionista dispone inoltre dei pulsanti diretti per **Modifica** ed **Elimina** (con conferma).

- **Creazione e Gestione dei Questionari Alimentari:** modulo per costruire dinamicamente l'elenco delle domande (a risposta aperta o a scelta multipla, obbligatorie o facoltative), monitorare lo stato del questionario (*Creato*, *Da completare*, *Completato*), inviarlo ai destinatari previsti e consultare le risposte definitive.

![Nutrizionista](images/fig_10.png)

![Nutrizionista](images/fig_11.png)

### **Medico**

- **Scheda Paziente Clinica:** punto di riferimento operativo del medico per ciascun paziente associato. Mostra i dati anagrafici e gli eventuali tutori, il collegamento diretto all'**Andamento paziente**, il riquadro riepilogativo del **Piano di stimolazione** (con stato *Attivo* o *Sospeso*, parametri correnti e comandi per creare, modificare, sospendere, riattivare o eliminare il piano) e il riquadro dei **Questionari informativi**.

- **Dashboard di Andamento del Paziente:** schermata analitica composta da quattro elementi coordinati:

  - **4 schede di indicatori sintetici** (*Sessioni svolte*, *Punteggio medio*, *Frequenza* media sulle ultime 4 settimane e *Livello di difficoltà*);

  - **Grafico dell'andamento dei punteggi** nel tempo;

  - **Tabella dello storico delle sessioni** svolte;

  - **Azione rapida sul piano**, che consente al medico di passare direttamente alla modifica o alla riattivazione del piano di stimolazione dopo aver valutato i risultati.

- **Creazione e Revisione del Piano di Stimolazione:** modulo snello e guidato per impostare o ricalibrare il **Livello di difficoltà** (da *1 – Iniziale* a *5 – Esperto*) e il **Numero di esercizi per sessione** (da 5 a 20), completo di validazione immediata, conservazione dei valori inseriti in caso di errore di rete e schermata di conferma finale.

- **Gestione dei Questionari Informativi:** interfaccia dedicata alla composizione delle domande (aperte o a scelta multipla), all'invio del questionario ai tutori o al paziente e alla consultazione ordinata delle risposte definitive inviate.

![Medico](images/fig_12.png)

![Medico](images/fig_13.png)

### **Amministratore**

- **Elenco degli utenti (*Gestione Utenti*):** schermata principale dell'Area Amministratore. Presenta una tabella paginata con i soli dati anagrafici degli utenti registrati, affiancata da una barra di ricerca testuale (per nome, cognome, codice fiscale o e-mail), da un filtro per ruolo e dal pulsante per aggiungere un nuovo utente. In alto, il pulsante **Gestisci associazioni** apre l'assegnazione delle figure di supporto. Su ciascuna riga sono disponibili le azioni rapide per modificare i dati, eliminare l'account e, per i profili di tipo *Paziente*, **Modifica associazioni**.

- **Inserimento nuovo utente e Finestra delle Credenziali:** modulo dedicato alla creazione di un nuovo account con selezione del ruolo e inserimento dei dati anagrafici. Al salvataggio si apre una schermata riepilogativa con l'e-mail e la password temporanea generata dal sistema, dotata del pulsante **Esporta credenziali**, che apre una versione pulita e pronta per la stampa o il salvataggio in PDF da consegnare all'utente.

- **Gestione associazioni utenti:** schermata aperta dal pulsante **Gestisci associazioni**, con i campi *Paziente*, *Figura da associare* e *Utente da associare*: mostra le associazioni attuali del paziente scelto e, con il pulsante **Associa**, gli assegna un **Medico**, un **Nutrizionista** o un **Tutore** nel rispetto delle regole di cardinalità.

- **Modifica associazioni:** schermata dedicata al singolo paziente, aperta dal pulsante **Modifica associazioni** nella sua riga, che mostra le figure attualmente collegate e consente di sostituirle o rimuoverle.

![Amministratore](images/fig_14.png)

![Amministratore](images/fig_15.png)
