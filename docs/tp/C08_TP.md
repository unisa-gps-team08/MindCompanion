![Logo MindCompanion](images/fig_01.png)

# Test Plan

| **Riferimento** | C08_TP |
| --- | --- |
| **Versione** | 1.0 |
| **Data** | 04/12/2026 |
| **Destinatario** | RSA; Cooperative; Enti Pubblici; |
| **Presentato da** | Gianluca Scisciolo, Gabriele Santoro, Francesco Rao |
| **Approvato da** |  |

---

## Revision History

| **Data** | **Versione** | **Descrizione** | **Autori** |
| :---: | :---: | :---: | :---: |
| 30/11/2026 | 0.1 | Struttura del documento | Massimo Giudice |
| 01/12/2026 | 0.2 | Stesura del documento | Massimo Giudice |
| 01/12/2026 | 0.3 | Stesura dei Test Case | Massimo Giudice |
| 04/12/2026 | 0.4 | Revisione del documento | Tutto il Team |

## Team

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

## Sommario

- [1. Introduzione](#1-introduzione)
  - [1.1. Obiettivo del Sistema](#11-obiettivo-del-sistema)
- [2. Relazione con altri documenti](#2-relazione-con-altri-documenti)
  - [2.1. Relazioni con il Requirement Analysis Document (RAD)](#21-relazioni-con-il-requirement-analysis-document-rad)
  - [2.2. Relazioni con il System Design Document (SDD)](#22-relazioni-con-il-system-design-document-sdd)
- [3. Feature da testare](#3-feature-da-testare)
- [4. Feature da non testare](#4-feature-da-non-testare)
- [5. Pass/Fail criteria](#5-passfail-criteria)
- [6. Approccio](#6-approccio)
  - [6.1. Testing di unità](#61-testing-di-unità)
  - [6.2. Testing d’integrazione](#62-testing-dintegrazione)
  - [6.3. Testing di sistema](#63-testing-di-sistema)
- [7. Test Cases](#7-test-cases)
  - [7.1. Gestione Utenza e Autenticazione](#71-gestione-utenza-e-autenticazione)
    - [7.1.1. TC_AD_8: Assegnazione associazioni tra paziente e figure di supporto](#711-tc_ad_8-assegnazione-associazioni-tra-paziente-e-figure-di-supporto)
  - [7.2. Gestione Stimolazione Cognitiva](#72-gestione-stimolazione-cognitiva)
    - [7.2.1. TC_MD_1: Creazione del piano di stimolazione cognitiva](#721-tc_md_1-creazione-del-piano-di-stimolazione-cognitiva)
    - [7.2.2. TC_MD_4: Revisione del piano di stimolazione cognitiva](#722-tc_md_4-revisione-del-piano-di-stimolazione-cognitiva)
    - [7.2.3. TC_PZ_1: Svolgimento della sessione di stimolazione cognitiva e aiuto progressivo](#723-tc_pz_1-svolgimento-della-sessione-di-stimolazione-cognitiva-e-aiuto-progressivo)
  - [7.3. Gestione Questionari](#73-gestione-questionari)
    - [7.3.1. TC_TT_8: Compilazione e invio del questionario informativo da parte del tutore](#731-tc_tt_8-compilazione-e-invio-del-questionario-informativo-da-parte-del-tutore)
    - [7.3.2. TC_PZ_4: Compilazione e invio del questionario alimentare da parte del paziente](#732-tc_pz_4-compilazione-e-invio-del-questionario-alimentare-da-parte-del-paziente)
  - [7.4. Gestione Nutrizionale](#74-gestione-nutrizionale)
    - [7.4.1. TC_NT_1: Creazione e pubblicazione del piano alimentare personalizzato](#741-tc_nt_1-creazione-e-pubblicazione-del-piano-alimentare-personalizzato)

---

# 1. Introduzione

Il presente documento costituisce il Test Plan (C08_TP) per la verifica e validazione di **MindCompanion**, una piattaforma software integrata finalizzata al contrasto, al monitoraggio e alla prevenzione del decadimento cognitivo lieve e delle forme di demenza, tra cui la malattia di Alzheimer. Il sistema è destinato a Residenze Sanitarie Assistenziali (RSA), cooperative sociali e Aziende Sanitarie Locali (ASL) e mira a superare la frammentazione informativa e la discontinuità assistenziale tra la struttura sanitaria, il domicilio del paziente e la rete che assiste il paziente o il singolo paziente se non è ancora assistito da qualcuno.

## 1.1. Obiettivo del Sistema

L'obiettivo primario di **MindCompanion** è offrire una soluzione tecnologica integrata in grado di superare i limiti dei sistemi di allenamento cognitivo tradizionali e di accentrare la gestione della salute del paziente.

In particolare, il sistema si propone di:

- **Personalizzare e dinamizzare la stimolazione cognitiva:** consentire al medico di assegnare, calibrare, modificare o sospendere piani di stimolazione cognitiva adattati alle reali necessità e all'andamento clinico del paziente, evitando la ripetitività degli esercizi a catalogo fisso.

- **Integrare la gestione nutrizionale e degli stili di vita:** permettere al nutrizionista di definire e aggiornare piani alimentari personalizzati e consultare le risposte del paziente al questionario alimentare, affrontando l'alimentazione come uno dei fattori chiave di prevenzione del decadimento cognitivo.

- **Garantire la continuità informativa e la trasparenza:** mettere a disposizione del tutore un punto di accesso centralizzato per prendere visione dell’andamento delle sessioni di stimolazione e del piano alimentare assegnato, riducendo la frammentazione delle informazioni tra struttura sanitaria e tutore.

- **Fornire uno strumento di supporto decisionale e di monitoraggio continuo:** dotare il personale medico e specialistico di storici e andamento delle sessioni per valutare con continuità e precisione l'evoluzione dello stato di salute del paziente anche al di fuori delle singole visite periodiche.

# 2. Relazione con altri documenti

Questo documento è strettamente collegato ai documenti prodotti fino ad ora: la gran parte delle funzioni previste da implementare sono già state specificate nei seguenti documenti prodotti in precedenza:

## 2.1. Relazioni con il Requirement Analysis Document (RAD)

I test case pianificati nel Test Plan sono relazionati ai requisiti funzionali, agli scenari, agli use case e ai mock-up definiti nel RAD. In particolare, le precondizioni, i flussi alternativi, i vincoli di validazione e gli scenari di errore definiti nei casi d'uso costituiscono la base per la derivazione delle categorie, delle scelte e degli oracoli dei test.

## 2.2. Relazioni con il System Design Document (SDD)

La decomposizione dei test per sottosistema e i criteri di verifica derivano dai Design Goals, dai cinque Trade-Off architetturali, dall'architettura stratificata chiusa Three-Tier + MVC e dal Class Diagram ristrutturato per MongoDB definiti nel System Design Document.

# 3. Feature da testare

Di seguito è riportata la lista delle funzionalità di cui si effettuerà il testing, raggruppate secondo i sottosistemi definiti nel System Design Document (SDD) e mappate ai corrispondenti requisiti funzionali del RAD:

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Sottosistema</strong></th>
<th style="text-align: center;"><strong>Funzionalità</strong></th>
<th style="text-align: center;"><strong>ID_Requisito</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td style="text-align: center;"><strong>Gestione Utenza e Autenticazione</strong></td>
<td>Assegnazione delle associazioni tra paziente e figure di supporto nel rispetto delle cardinalità.</td>
<td style="text-align: center;">RF_AD_8, RF_AD_7</td>
</tr>
<tr>
<td rowspan="3" style="text-align: center;"><strong>Gestione Stimolazione Cognitiva</strong></td>
<td>Creazione del piano di stimolazione cognitiva personalizzato per il paziente.</td>
<td style="text-align: center;">RF_MD_1, RF_MD_3</td>
</tr>
<tr>
<td>Revisione dei parametri del piano di stimolazione cognitiva attivo.</td>
<td style="text-align: center;">RF_MD_4, RF_MD_3, RF_MD_2</td>
</tr>
<tr>
<td>Svolgimento della sessione di stimolazione cognitiva con validatore di univocità e aiuto progressivo. Il validatore di univocità (RNF_FUN_2) è verificato con i test di unità del Generatore Esercizi e non dai frame di TC_PZ_1 (vedi §7.2.3).</td>
<td style="text-align: center;">RF_PZ_1, RF_PZ_6</td>
</tr>
<tr>
<td rowspan="2" style="text-align: center;"><strong>Gestione Questionari</strong></td>
<td>Compilazione, salvataggio in bozza e invio definitivo del questionario informativo.</td>
<td style="text-align: center;">RF_TT_8, RF_TT_9</td>
</tr>
<tr>
<td>Compilazione, salvataggio in bozza e invio definitivo del questionario alimentare.</td>
<td style="text-align: center;">RF_PZ_4</td>
</tr>
<tr>
<td style="text-align: center;"><strong>Gestione Nutrizionale</strong></td>
<td>Creazione e pubblicazione del piano alimentare personalizzato per il paziente.</td>
<td style="text-align: center;">RF_NT_1, RF_NT_6</td>
</tr>
</tbody>
</table>

*Nota:* L'autenticazione profilata alla piattaforma (RF_UE_1) costituisce precondizione trasversale necessaria all'esecuzione di tutti i casi d'uso elencati.

# 4. Feature da non testare

Sono esclusi dal presente ciclo di verifica tutti i Requisiti Funzionali non elencati nella tabella della Sezione 3. In coerenza con l'approccio incrementale del progetto e con il trade-off *"Funzionalità vs Tempi di sviluppo"* definito nell'SDD, questo piano si concentra sui sette casi d'uso principali formalizzati in tabella nel RAD — insieme ai relativi requisiti funzionali inclusi («include») e alle estensioni esplicitamente verificate (RF_PZ_6) — rinviando alle iterazioni successive di testing le restanti funzionalità del sistema

# 5. Pass/Fail criteria

Le attività di testing hanno l'obiettivo di individuare la presenza di difetti (*fault*) all'interno del sistema prima del rilascio, al fine di consentirne la tempestiva rimozione. L'esito di ciascun test case è valutato confrontando il comportamento osservato del sistema con un oracolo, definito a partire dai requisiti funzionali, non funzionali e dagli scenari del RAD:

- **Pass:** un test case è superato se, a fronte degli input e delle precondizioni specificate nel *Test Frame*, l'output prodotto dal sistema e lo stato persistente risultante coincidono con quelli attesi dall'oracolo.

- **Fail:** Un test case fallisce (Fail) se, fornito uno specifico insieme di input (Test Frame), l'output ottenuto dal sistema differisce dall'output atteso dall'oracolo oppure viola un vincolo di sicurezza, integrità o persistenza definito nei requisiti.

# 6. Approccio

In coerenza con l’architettura stratificata chiusa Three-Tier + MVC e con lo stack tecnologico di MindCompanion, il piano di testing si articola in tre fasi progressive:

- Testing di unità;

- Testing di integrazione;

- Testing di sistema.

## 6.1. Testing di unità

Il testing di unità ha l'obiettivo di verificare in isolamento i singoli moduli applicativi individuati nel modello ad oggetti e nella decomposizione in sottosistemi. I casi di test sono progettati con approccio Black-box e implementati direttamente nel codebase attraverso il **test runner nativo di Node.js** e il relativo modulo di asserzioni. La correttezza statica dei tipi e dei componenti React è inoltre verificata tramite il compilatore **TypeScript** e **ESLint**.

## 6.2. Testing d’integrazione

Il testing d'integrazione verifica la corretta cooperazione tra i livelli interni dell'Application Tier e il Data Tier. Viene adottato un approccio Bottom-up: mediante il test runner nativo di Node.js, si integrano le API route di Next.js e i moduli del Model (GestioneDatiPersistenti), tramite il driver MongoDB per Node.js, con un'istanza containerizzata isolata di MongoDB inizializzata con schema e dati di seed, verificando il controllo degli accessi, le regole di cardinalità applicativa, la cifratura selettiva a riposo e la persistenza progressiva.

## 6.3. Testing di sistema

Il testing di sistema verifica che l'applicazione nel suo complesso soddisfi i requisiti funzionali e non funzionali definiti nel RAD, in un ambiente equivalente a quello di produzione. Con approccio **Black-box**, vengono eseguiti scenari end-to-end direttamente dai browser web supportati, simulando le interazioni complete dei cinque ruoli applicativi. Questa fase consente di validare i flussi principali dei casi d'uso, il controllo degli accessi profilato per ruolo, la persistenza delle sessioni e delle bozze in caso di disconnessione e la responsività dell'interfaccia su schermi desktop e tablet.

# 7. Test Cases

Di seguito sono elencati i test case delle principali funzionalità del sistema MindCompanion, progettati mediante la tecnica black-box di **Category Partition**. Per ciascuna funzionalità sono riportati i parametri di input, le categorie di equivalenza, le scelte con vincoli di errore/proprietà e la tabella finale dei Test Frame con l'esito atteso.

## 7.1. Gestione Utenza e Autenticazione

Verifica le operazioni di e gestione delle associazioni paziente-figure di supporto nel rispetto dei vincoli di cardinalità applicativi su MongoDB.

### 7.1.1. TC_AD_8: Assegnazione associazioni tra paziente e figure di supporto

Verifica i controlli applicativi di integrità referenziale, corrispondenza ruolo e cardinalità (al massimo 1 Medico, al massimo 1 Nutrizionista, 0..\* Tutori, nessuna associazione duplicata) descritti in UC_AD_1 (RF_AD_8, RF_AD_7) e nel Trade-Off SDD "Flessibilità vs Integrità dei dati", Unità funzionale da testare: assegnaAssociazione(String idPaziente, String ruolo, String idUtente).

<table>
<thead>
<tr>
<th colspan="3" style="text-align: center;"><strong>Parametro: idPaziente</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Validità paziente [PZ]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Id non corrispondente ad alcun utente registrato [ERROR]</p></li>
<li><p>Utente registrato con ruolo ≠ "Paziente" [ERROR]</p></li>
<li><p>Utente registrato con ruolo == "Paziente" [property PZ_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Classe non valida: soggetto inesistente (entry condition UC_AD_1)</p></li>
<li><p>Classe non valida: solo un paziente riceve figure di supporto (RF_AD_8)</p></li>
<li><p>Unica classe valida</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Parametro: ruolo</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Ruolo selezionato [RS]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Nessun ruolo selezionato [error]</p></li>
<li><p>Medico [property MED]</p></li>
<li><p>Nutrizionista [property NUT]</p></li>
<li><p>Tutore [property TUT]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Classe non valida: i ruoli associabili sono solo Medico, Nutrizionista e Tutore (RF_AD_8)</p></li>
<li><p>Cardinalità max 1</p></li>
<li><p>Cardinalità max 1</p></li>
<li><p>Cardinalità 0..*: regola diversa, quindi non equivalente agli altri due</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Parametro: idUtente</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Utente selezionato [CR]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Nessun utente selezionato [error]</p></li>
<li><p>Utente con ruolo ≠ ruolo selezionato [error]</p></li>
<li><p>Utente con ruolo == ruolo selezionato [property CR_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>"Associa" non abilitato (UC_AD_1 passo 6)</p></li>
<li><p>Controllo del ruolo previsto al passo 8</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Condizione d'ambiente: utenti registrati con il ruolo selezionato</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Utenti disponibili [UD]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Nessun utente con quel ruolo [error]</p></li>
<li><p>Almeno un utente con quel ruolo</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Flusso alternativo 4.a1 "Nessun utente registrato con ruolo …"</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Condizione d'ambiente: associazioni già presenti</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Univocità associazione [UA]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Coppia (paziente, utente) già presente [if CR_OK] [error]</p></li>
<li><p>Coppia (paziente, utente) non presente [if CR_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Associazione duplicata (8.e1)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td style="text-align: center;">Figure dello stesso ruolo già associate [VC]</td>
<td style="text-align: center;"><ol type="1">
<li><p>0 medici associati [if MED]</p></li>
<li><p>1 medico già associato [if MED] [error]</p></li>
<li><p>0 nutrizionisti associati [if NUT]</p></li>
<li><p>1 nutrizionista già associato [if NUT] [error]</p></li>
<li><p>0 tutori associati [if TUT]</p></li>
<li><p>Almeno 1 tutore già associato [if TUT]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Valore limite: dopo l'operazione il paziente arriva a 1 medico, il massimo</p></li>
<li><p>Supera il massimo di 1 medico associato (8.e1)</p></li>
<li><p>Valore limite: dopo l'operazione il paziente arriva a 1 nutrizionista, il massimo</p></li>
<li><p>Supera il massimo di 1 nutrizionista associato (8.e1)</p></li>
<li><p>Limite inferiore della cardinalità 0..*</p></li>
<li><p>0..* non ha massimo: verifica che il limite di 1 non sia applicato anche ai tutori</p></li>
</ol></td>
</tr>
</tbody>
</table>

| **Test Case ID** | **Test Frame** | **Input e Ambiente** | **Esito** | **Oracolo** |
| :---: | :---: | :---: | :---: | --- |
| TC_AD_8.1 | PZ3, RS2, CR3, UD2, UA2, VC1 | P01, ruolo Medico, utente M01; P01 senza medico associato | **Corretto** | Associazione P01–M01 salvata su MongoDB; messaggio "Associazione creata correttamente."; all'amministratore sono mostrati solo i dati anagrafici (RNF_FUN_3). |
| TC_AD_8.2 | PZ3, RS3, CR3, UD2, UA2, VC3 | P01, ruolo Nutrizionista, utente N01; P01 senza nutrizionista associato | **Corretto** | Associazione P01–N01 salvata su MongoDB; messaggio "Associazione creata correttamente."; all'amministratore sono mostrati solo i dati anagrafici (RNF_FUN_3). |
| TC_AD_8.3 | PZ3, RS4, CR3, UD2, UA2, VC5 | P01, ruolo Tutore, utente T01; P01 senza tutori associati | **Corretto** | Associazione P01–T01 salvata su MongoDB; messaggio "Associazione creata correttamente."; all'amministratore sono mostrati solo i dati anagrafici (RNF_FUN_3). |
| TC_AD_8.4 | PZ3, RS4, CR3, UD2, UA2, VC6 | P01, ruolo Tutore, utente T02; P01 già associato al tutore T01 | **Corretto** | Associazione P01–T02 salvata su MongoDB; messaggio "Associazione creata correttamente."; all'amministratore sono mostrati solo i dati anagrafici (RNF_FUN_3). P01 risulta associato a 2 tutori. |
| TC_AD_8.5 | PZ1 \[ERROR\] | pazienteId = P99 (id ben formato ma non presente nel database), ruolo Medico, utente M01 | **Errore** | Richiesta rifiutata (HTTP 404) con messaggio "Il paziente selezionato non esiste."; nessuna associazione creata su MongoDB. |
| TC_AD_8.6 | PZ2 \[ERROR\] | pazienteId = M02 (utente con ruolo Medico), ruolo Medico, utente M01 | **Errore** | Richiesta rifiutata (HTTP 404) con messaggio "Il paziente selezionato non esiste."; nessuna associazione creata su MongoDB. |
| TC_AD_8.7 | RS1 \[ERROR\] | P01, ruolo assente, utente M01 | **Errore** | Richiesta rifiutata (HTTP 400) con messaggio "Paziente, utente o ruolo non validi."; nessuna associazione creata su MongoDB. |
| TC_AD_8.8 | CR1 \[ERROR\] | P01, ruolo Medico, nessun utente selezionato | **Errore** | Pulsante "Associa" disabilitato (UC_AD_1 passo 6); nessuna associazione creata su MongoDB. |
| TC_AD_8.9 | CR2 \[ERROR\] | P01, ruolo Medico, utente N01 (ruolo Nutrizionista) | **Errore** | Richiesta rifiutata (HTTP 400) con messaggio "L'utente selezionato non appartiene al ruolo richiesto."; nessuna associazione creata su MongoDB. |
| TC_AD_8.10 | UD1 \[ERROR\] | P01, ruolo Nutrizionista; nessun nutrizionista registrato | **Errore** | Messaggio informativo "Nessun utente registrato con ruolo nutrizionista." (UC_AD_1 flusso 4.a1); campo "Utente da associare" e pulsante "Associa" disabilitati; nessuna associazione creata su MongoDB. |
| TC_AD_8.11 | UA1 \[ERROR\] | P01, ruolo Tutore, utente T01; P01 già associato al tutore T01 | **Errore** | Operazione bloccata (UC_AD_1 passo 8.e1): messaggio di errore "Questo tutore è già associato al paziente."; MongoDB invariato. |
| TC_AD_8.12 | VC2 \[ERROR\] | P01, ruolo Medico, utente M02; P01 già associato al medico M01 | **Errore** | Violazione cardinalità (UC_AD_1 passo 8.e1): messaggio di errore "Il paziente ha già un medico associato. Rimuovi o sostituisci l'associazione esistente."; P01 resta associato a M01. |
| TC_AD_8.13 | VC4 \[ERROR\] | P01, ruolo Nutrizionista, utente N02; P01 già associato al nutrizionista N01 | **Errore** | Violazione cardinalità (UC_AD_1 passo 8.e1): messaggio di errore "Il paziente ha già un nutrizionista associato. Rimuovi o sostituisci l'associazione esistente."; P01 resta associato a N01. |

## 7.2. Gestione Stimolazione Cognitiva

Verifica il ciclo di vita del piano di stimolazione cognitiva (creazione e revisione lato Medico) e l’esecuzione della sessione di esercizi lato Paziente, inclusi il validatore formale del Generatore Esercizi, l’aiuto progressivo e la persistenza progressiva.

### 7.2.1. TC_MD_1: Creazione del piano di stimolazione cognitiva

Verifica la creazione del piano di stimolazione da parte del Medico associato al paziente, con la validazione dei parametri interi definiti in UC_MD_2 (livello di difficoltà ∈ \[1..5\] e numero di esercizi per sessione ∈ \[5..20\]), il rispetto della cardinalità Paziente 0..1 PianoStimolazione e la gestione dell'errore di connessione durante il salvataggio (UC_MD_2, RF_MD_1, RF_MD_3). Unità funzionale da testare: creazionePianoStimolazione(int livelloDifficolta, int numeroEsercizi).

<table>
<thead>
<tr>
<th colspan="7" style="text-align: center;"><strong>Condizione d'ambiente: paziente selezionato</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" style="text-align: center;"><strong>Categoria</strong></td>
<td colspan="3" style="text-align: center;"><strong>Scelta</strong></td>
<td colspan="2" style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td colspan="2" style="text-align: center;">Associazione al medico [AS]</td>
<td colspan="3" style="text-align: center;"><ol type="1">
<li><p>Paziente non associato al Medico autenticato [error]</p></li>
<li><p>Paziente associato al Medico autenticato [PROPERTY_AS_OK]</p></li>
</ol></td>
<td colspan="2" style="text-align: center;"><ol type="1">
<li><p>Classe non valida: accesso consentito solo al Medico associato al paziente (entry condition 2, RNF_FUN_3)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td colspan="2" style="text-align: center;">Piano già presente [PE]</td>
<td colspan="3" style="text-align: center;"><ol type="1">
<li><p>Il paziente ha già un piano di stimolazione, "Attivo" o "Sospeso" [if PROPERTY_AS_OK] [error]</p></li>
<li><p>Il paziente non ha un piano di stimolazione [if PROPERTY_AS_OK] [PROPERTY_PE_OK]</p></li>
</ol></td>
<td colspan="2" style="text-align: center;"><ol type="1">
<li><p>Classe non valida: un paziente ha al massimo un piano (entry condition 3, NOTE di UC_MD_2, cardinalità 0..1)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td colspan="7" style="text-align: center;"><strong>Parametro: livelloDifficolta</strong></td>
</tr>
<tr>
<td colspan="2" style="text-align: center;"><strong>Categoria</strong></td>
<td colspan="3" style="text-align: center;"><strong>Scelta</strong></td>
<td colspan="2" style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td colspan="2" style="text-align: center;">Valore difficoltà [LD]</td>
<td colspan="3" style="text-align: center;"><ol type="1">
<li><p>Campo vuoto [error]</p></li>
<li><p>Valore non intero [error]</p></li>
<li><p>Valore &lt; 1 [error]</p></li>
<li><p>Valore &gt; 5 [error]</p></li>
<li><p>Valore intero, 1 ≤ valore ≤ 5 [PROPERTY_LD_OK]</p></li>
</ol></td>
<td colspan="2" style="text-align: center;"><ol type="1">
<li><p>Parametro non compilato (passo 8.e1)</p></li>
<li><p>Parametro non intero (passo 8.e1)</p></li>
<li><p>Sotto il minimo ammesso (passo 8.e1)</p></li>
<li><p>Sopra il massimo ammesso (passo 8.e1)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td colspan="7" style="text-align: center;"><strong>Parametro: numeroEsercizi</strong></td>
</tr>
<tr>
<td colspan="2" style="text-align: center;"><strong>Categoria</strong></td>
<td colspan="3" style="text-align: center;"><strong>Scelta</strong></td>
<td colspan="2" style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td colspan="2" style="text-align: center;">Numero esercizi [NE]</td>
<td colspan="3" style="text-align: center;"><ol type="1">
<li><p>Campo vuoto [error]</p></li>
<li><p>Valore non intero [error]</p></li>
<li><p>Valore &lt; 5 [error]</p></li>
<li><p>Valore &gt; 20 [error]</p></li>
<li><p>Valore intero, 5 ≤ valore ≤ 20 [PROPERTY_NE_OK]</p></li>
</ol></td>
<td colspan="2" style="text-align: center;"><ol type="1">
<li><p>Parametro non compilato (passo 8.e1)</p></li>
<li><p>Parametro non intero (passo 8.e1)</p></li>
<li><p>Sotto il minimo ammesso (passo 8.e1)</p></li>
<li><p>Sopra il massimo ammesso (passo 8.e1)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td colspan="7" style="text-align: center;"><strong>Condizione d'ambiente: connessione</strong></td>
</tr>
<tr>
<td colspan="2" style="text-align: center;"><strong>Categoria</strong></td>
<td colspan="3" style="text-align: center;"><strong>Scelta</strong></td>
<td colspan="2" style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td colspan="2" style="text-align: center;">Connessione [CS]</td>
<td colspan="3" style="text-align: center;"><ol type="1">
<li><p>Errore di connessione durante il salvataggio [if PROPERTY_LD_OK and PROPERTY_NE_OK] [errore]</p></li>
<li><p>Connessione attiva [if PROPERTY_LD_OK and PROPERTY_NE_OK]</p></li>
</ol></td>
<td colspan="2" style="text-align: center;"><ol type="1">
<li><p>Flusso di errore 9.e1</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Test Case ID</strong></td>
<td colspan="2" style="text-align: center;"><strong>Test Frame</strong></td>
<td style="text-align: center;"><strong>Input e Ambiente</strong></td>
<td colspan="2" style="text-align: center;"><strong>Esito</strong></td>
<td style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td style="text-align: center;">TC_MD_1.1</td>
<td colspan="2" style="text-align: center;">AS1</td>
<td style="text-align: center;">Medico M01, paziente P02 (associato al medico M02), livello = 3, esercizi = 10</td>
<td colspan="2" style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Richiesta rifiutata (HTTP 403) con messaggio "Accesso negato: il paziente non è associato al tuo profilo." (RNF_FUN_3); nessun piano creato su MongoDB.</td>
</tr>
<tr>
<td style="text-align: center;">TC_MD_1.2</td>
<td colspan="2" style="text-align: center;">AS2, PE1</td>
<td style="text-align: center;">Medico M01, paziente P03 (associato a M01, con piano "Attivo"), livello = 3, esercizi = 10</td>
<td colspan="2" style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Il pulsante "Aggiungi piano stimolazione" non è mostrato nella scheda di P03 (NOTE di UC_MD_2); una richiesta diretta è rifiutata (HTTP 409) con messaggio "Il paziente ha già un piano di stimolazione."; il piano di P03 resta invariato.</td>
</tr>
<tr>
<td style="text-align: center;">TC_MD_1.3</td>
<td colspan="2" style="text-align: center;">AS2, PE2, LD1</td>
<td style="text-align: center;">Medico M01, paziente P01, nessun livello selezionato, esercizi = 10</td>
<td colspan="2" style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di confermare."; campo livello evidenziato in rosso con messaggio "Inserisci il livello di difficoltà." (passo 8.e1); nessun piano creato su MongoDB.</td>
</tr>
<tr>
<td style="text-align: center;">TC_MD_1.4</td>
<td colspan="2" style="text-align: center;">AS2, PE2, LD2</td>
<td style="text-align: center;">Medico M01, paziente P01, livello = 2.5, esercizi = 10</td>
<td colspan="2" style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Richiesta rifiutata (HTTP 400) con messaggio "Compila correttamente tutti i parametri obbligatori prima di confermare." e, per il livello, "Il livello di difficoltà deve essere un numero intero." (passo 8.e1); nessun piano creato su MongoDB.</td>
</tr>
<tr>
<td style="text-align: center;">TC_MD_1.5</td>
<td colspan="2" style="text-align: center;">AS2, PE2, LD3</td>
<td style="text-align: center;">Medico M01, paziente P01, livello = 0, esercizi = 10</td>
<td colspan="2" style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Richiesta rifiutata (HTTP 400) con messaggio "Compila correttamente tutti i parametri obbligatori prima di confermare." e, per il livello, "Il livello di difficoltà deve essere compreso tra 1 e 5." (passo 8.e1); nessun piano creato su MongoDB.</td>
</tr>
<tr>
<td style="text-align: center;">TC_MD_1.6</td>
<td colspan="2" style="text-align: center;">AS2, PE2, LD4</td>
<td style="text-align: center;">Medico M01, paziente P01, livello = 6, esercizi = 10</td>
<td colspan="2" style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Richiesta rifiutata (HTTP 400) con messaggio "Compila correttamente tutti i parametri obbligatori prima di confermare." e, per il livello, "Il livello di difficoltà deve essere compreso tra 1 e 5." (passo 8.e1); nessun piano creato su MongoDB.</td>
</tr>
<tr>
<td style="text-align: center;">TC_MD_1.7</td>
<td colspan="2" style="text-align: center;">AS2, PE2, LD5, NE1</td>
<td style="text-align: center;">Medico M01, paziente P01, livello = 3, esercizi vuoto</td>
<td colspan="2" style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di confermare."; campo esercizi evidenziato in rosso con messaggio "Inserisci il numero di esercizi." (passo 8.e1); nessun piano creato su MongoDB.</td>
</tr>
<tr>
<td style="text-align: center;">TC_MD_1.8</td>
<td colspan="2" style="text-align: center;">AS2, PE2, LD5, NE2</td>
<td style="text-align: center;">Medico M01, paziente P01, livello = 3, esercizi = 7.5</td>
<td colspan="2" style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di confermare."; campo esercizi evidenziato in rosso con messaggio "Il numero di esercizi deve essere un numero intero." (passo 8.e1); nessun piano creato su MongoDB.</td>
</tr>
<tr>
<td style="text-align: center;">TC_MD_1.9</td>
<td colspan="2" style="text-align: center;">AS2, PE2, LD5, NE3</td>
<td style="text-align: center;">Medico M01, paziente P01, livello = 3, esercizi = 4</td>
<td colspan="2" style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di confermare."; campo esercizi evidenziato in rosso con messaggio "Il numero di esercizi deve essere compreso tra 5 e 20." (passo 8.e1); nessun piano creato su MongoDB.</td>
</tr>
<tr>
<td style="text-align: center;">TC_MD_1.10</td>
<td colspan="2" style="text-align: center;">AS2, PE2, LD5, NE4</td>
<td style="text-align: center;">Medico M01, paziente P01, livello = 3, esercizi = 21</td>
<td colspan="2" style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di confermare."; campo esercizi evidenziato in rosso con messaggio "Il numero di esercizi deve essere compreso tra 5 e 20." (passo 8.e1); nessun piano creato su MongoDB.</td>
</tr>
<tr>
<td style="text-align: center;">TC_MD_1.11</td>
<td colspan="2" style="text-align: center;">AS2, PE2, LD5, NE5, CS1</td>
<td style="text-align: center;">Medico M01, paziente P01, livello = 3, esercizi = 10; connessione di rete interrotta durante il salvataggio</td>
<td colspan="2" style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Messaggio "Errore di connessione durante il salvataggio. I valori inseriti sono stati conservati: riprova o annulla." (passo 9.e1); i valori 3 e 10 restano nel modulo; nessun piano creato su MongoDB.</td>
</tr>
<tr>
<td style="text-align: center;">TC_MD_1.12</td>
<td colspan="2" style="text-align: center;">AS2, PE2, LD5, NE5, CS2</td>
<td style="text-align: center;">Medico M01, paziente P01, livello = 3, esercizi = 10; connessione attiva</td>
<td colspan="2" style="text-align: center;"><strong>Corretto</strong></td>
<td style="text-align: center;">Piano salvato su MongoDB nello stato "Attivo" con livello 3, 10 esercizi e data di creazione, associato a P01; messaggio "Piano di stimolazione creato con successo nello stato “Attivo”. Al successivo accesso il paziente troverà la sessione prescritta nella propria area." (passo 9).</td>
</tr>
<tr>
<td style="text-align: center;"></td>
<td style="text-align: center;"></td>
<td style="text-align: center;"></td>
<td style="text-align: center;"></td>
<td style="text-align: center;"></td>
<td style="text-align: center;"></td>
<td style="text-align: center;"></td>
</tr>
</tbody>
</table>

### 7.2.2. TC_MD_4: Revisione del piano di stimolazione cognitiva

Verifica la revisione dei parametri del piano di stimolazione da parte del Medico associato al paziente, dalla schermata dell'andamento (UC_MD_1, RF_MD_4): l'accesso consentito solo al Medico associato (RNF_FUN_3), la presenza di un piano nello stato "Attivo" (entry condition 3, flusso 4.a1), l'uscita senza salvare (9.a1–9.a2), la validazione dei parametri interi livello di difficoltà ∈ \[1..5\] e numero di esercizi per sessione ∈ \[5..20\] (10.e1–10.e2) e l'errore di connessione durante il salvataggio (10.e3–10.e4). Unità funzionale da testare: revisiona (int livelloDifficolta, int numeroEsercizi) di PianoStimolazione.

<table>
<thead>
<tr>
<th colspan="3" style="text-align: center;"><strong>Condizione d'ambiente: paziente selezionato</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Associazione al medico [AS]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Paziente non associato al Medico autenticato [ERROR]</p></li>
<li><p>Paziente associato al Medico autenticato [PROPERTY_AS_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Classe non valida: accesso consentito solo al Medico associato al paziente (entry condition 2, RNF_FUN_3)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td style="text-align: center;">Stato del piano [ST]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Il paziente non ha un piano di stimolazione [if PROPERTY_AS_OK] [errore]</p></li>
<li><p>Piano nello stato "Sospeso" [if PROPERTY_AS_OK] [ERROR]</p></li>
<li><p>Piano nello stato "Attivo" [if PROPERTY_AS_OK] [PROPERTY_ST_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Classe non valida: non c'è un piano da revisionare (entry condition 3)</p></li>
<li><p>Classe non valida: la modifica non è disponibile finché il piano non viene riattivato (flusso 4.a1)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Condizione d'ambiente: uscita dalla modifica</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Uscita senza salvare [US]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Il Medico preme "Esci senza salvare" [if PROPERTY_ST_OK] [ERROR]</p></li>
<li><p>Il Medico preme "Salva" [if PROPERTY_ST_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Flusso alternativo 9.a1–9.a2: le modifiche sono scartate</p></li>
<li><p>Classe valida (passo 9)</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Parametro: livelloDifficolta</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Valore difficoltà [LD]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Campo vuoto [if PROPERTY_ST_OK] [ERROR]</p></li>
<li><p>Valore non intero [if PROPERTY_ST_OK] [errore]</p></li>
<li><p>Valore &lt; 1 [if PROPERTY_ST_OK] [ERROR]</p></li>
<li><p>Valore &gt; 5 [if PROPERTY_ST_OK] [ERROR]</p></li>
<li><p>Valore intero, 1 ≤ valore ≤ 5 [if PROPERTY_ST_OK] [PROPERTY_LD_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Parametro non compilato (passo 10.e1)</p></li>
<li><p>Parametro non intero (passo 10.e1)</p></li>
<li><p>Sotto il minimo ammesso (passo 10.e1)</p></li>
<li><p>Sopra il massimo ammesso (passo 10.e1)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Parametro: numeroEsercizi</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Numero esercizi [NE]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Campo vuoto [if PROPERTY_LD_OK] [ERROR]</p></li>
<li><p>Valore non intero [if PROPERTY_LD_OK] [errore]</p></li>
<li><p>Valore &lt; 5 [if PROPERTY_LD_OK] [ERROR]</p></li>
<li><p>Valore &gt; 20 [if PROPERTY_LD_OK] [ERROR]</p></li>
<li><p>Valore intero, 5 ≤ valore ≤ 20 [if PROPERTY_LD_OK] [PROPERTY_NE_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Parametro non compilato (passo 10.e1)</p></li>
<li><p>Parametro non intero (passo 10.e1)</p></li>
<li><p>Sotto il minimo ammesso (passo 10.e1)</p></li>
<li><p>Sopra il massimo ammesso (passo 10.e1)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Condizione d'ambiente: connessione</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Connessione [CS]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Errore di connessione durante il salvataggio [if PROPERTY_LD_OK and PROPERTY_NE_OK] [ERROR]</p></li>
<li><p>Connessione attiva [if PROPERTY_LD_OK and PROPERTY_NE_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Flusso di errore 10.e3–10.e4</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
</tbody>
</table>

| **Test Case ID** | **Test Frame** | **Input e Ambiente** | **Esito** | **Oracolo** |
| :---: | :---: | :---: | :---: | --- |
| TC_MD_4.1 | AS1 | Medico M01, paziente P04 (associato al medico M02, piano "Attivo"), livello = 3, esercizi = 10 | **Errore** | Richiesta rifiutata (HTTP 403) con messaggio "Accesso negato: il paziente non è associato al tuo profilo." (RNF_FUN_3); il piano di P04 resta invariato su MongoDB. |
| TC_MD_4.2 | AS2, ST1 | Medico M01, paziente P02 (associato a M01, senza piano), livello = 3, esercizi = 10 | **Errore** | La scheda di P02 mostra "Nessun piano di stimolazione attivo o sospeso" e non permette di arrivare a "Modifica piano di stimolazione"; una richiesta diretta è rifiutata (HTTP 404) con messaggio "Il paziente non ha ancora un piano di stimolazione."; nessun piano creato o modificato su MongoDB. |
| TC_MD_4.3 | AS2, ST2 | Medico M01, paziente P03 (associato a M01, piano "Sospeso"), livello = 3, esercizi = 10 | **Errore** | Nella schermata dell'andamento di P03 il pulsante "Modifica piano di stimolazione" non è disponibile, è mostrato "Riattiva piano" e compare l'avviso "Il piano di stimolazione di questo paziente è attualmente sospeso. La modifica dei parametri non è consentita finché il piano non viene riattivato. Puoi comunque consultare lo storico delle sessioni svolte." (flusso 4.a1); una richiesta diretta è rifiutata (HTTP 409) con messaggio "Il piano di stimolazione è sospeso: riattivalo prima di modificarne i parametri."; il piano resta "Sospeso" e invariato su MongoDB. |
| TC_MD_4.4 | AS2, ST3, US1 | Medico M01, paziente P01 (piano "Attivo" con livello 2 e 8 esercizi); modifica i valori in livello = 3, esercizi = 10 e preme "Esci senza salvare" | **Errore** | Le modifiche sono scartate e il Medico torna alla scheda del paziente P01, che mostra ancora livello 2 e 8 esercizi; il piano resta invariato su MongoDB (9.a1–9.a2). |
| TC_MD_4.5 | AS2, ST3, US2, LD1 | Medico M01, paziente P01, nessun livello selezionato, esercizi = 10 | **Errore** | Richiesta rifiutata (HTTP 400) con messaggio "Compila correttamente tutti i parametri obbligatori prima di confermare." e, per il livello, "Inserisci il livello di difficoltà."; il piano resta invariato su MongoDB (passo 10.e1). |
| TC_MD_4.6 | AS2, ST3, US2, LD2 | Medico M01, paziente P01, livello = 2.5, esercizi = 10 | **Errore** | Richiesta rifiutata (HTTP 400) con messaggio "Compila correttamente tutti i parametri obbligatori prima di confermare." e, per il livello, "Il livello di difficoltà deve essere un numero intero."; il piano resta invariato su MongoDB (passo 10.e1). |
| TC_MD_4.7 | AS2, ST3, US2, LD3 | Medico M01, paziente P01, livello = 0, esercizi = 10 | **Errore** | Richiesta rifiutata (HTTP 400) con messaggio "Compila correttamente tutti i parametri obbligatori prima di confermare." e, per il livello, "Il livello di difficoltà deve essere compreso tra 1 e 5."; il piano resta invariato su MongoDB (passo 10.e1). |
| TC_MD_4.8 | AS2, ST3, US2, LD4 | Medico M01, paziente P01, livello = 6, esercizi = 10 | **Errore** | Richiesta rifiutata (HTTP 400) con messaggio "Compila correttamente tutti i parametri obbligatori prima di confermare." e, per il livello, "Il livello di difficoltà deve essere compreso tra 1 e 5."; il piano resta invariato su MongoDB (passo 10.e1). |
| TC_MD_4.9 | AS2, ST3, US2, LD5, NE1 | Medico M01, paziente P01, livello = 3, esercizi vuoto | **Errore** | Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di salvare."; campo esercizi evidenziato in rosso con messaggio "Inserisci il numero di esercizi."; il piano resta invariato su MongoDB (passo 10.e1). |
| TC_MD_4.10 | AS2, ST3, US2, LD5, NE2 | Medico M01, paziente P01, livello = 3, esercizi = 7.5 | **Errore** | Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di salvare."; campo esercizi evidenziato in rosso con messaggio "Il numero di esercizi deve essere un numero intero."; il piano resta invariato su MongoDB (passo 10.e1). |
| TC_MD_4.11 | AS2, ST3, US2, LD5, NE3 | Medico M01, paziente P01, livello = 3, esercizi = 4 | **Errore** | Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di salvare."; campo esercizi evidenziato in rosso con messaggio "Il numero di esercizi deve essere compreso tra 5 e 20."; il piano resta invariato su MongoDB (passo 10.e1). |
| TC_MD_4.12 | AS2, ST3, US2, LD5, NE4 | Medico M01, paziente P01, livello = 3, esercizi = 21 | **Errore** | Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di salvare."; campo esercizi evidenziato in rosso con messaggio "Il numero di esercizi deve essere compreso tra 5 e 20."; il piano resta invariato su MongoDB (passo 10.e1). |
| TC_MD_4.13 | AS2, ST3, US2, LD5, NE5, CS1 | Medico M01, paziente P01, livello = 3, esercizi = 10; connessione di rete interrotta durante il salvataggio | **Errore** | Messaggio "Errore di connessione: salvataggio fallito, piano invariato."; i valori 3 e 10 restano nel modulo; il piano precedente resta in vigore, invariato su MongoDB (passo 10.e3). |
| TC_MD_4.14 | AS2, ST3, US2, LD5, NE5, CS2 | Medico M01, paziente P01, livello = 3, esercizi = 10; connessione attiva | **Corretto** | Piano salvato su MongoDB con livello 3, 10 esercizi e data di ultima revisione, ancora nello stato "Attivo"; compare la finestra "Piano aggiornato correttamente" e il testo "Nuovo livello: 3 (Intermedio) · Esercizi per sessione: 10 · Ultima revisione: gg/mm/aaaa. Il paziente svolgerà le prossime sessioni con il piano aggiornato."; premendo "OK" il Medico torna alla scheda del paziente (passo 10). |

### 7.2.3. TC_PZ_1: Svolgimento della sessione di stimolazione cognitiva e aiuto progressivo

Verifica lo svolgimento della sessione di stimolazione cognitiva prescritta da parte del Paziente: la disponibilità della sessione in base allo stato del piano e alle sessioni del giorno, la valutazione della risposta con fino a 2 aiuti progressivi e feedback empatico (RF_PZ_6, RNF_USA_1), l'uscita volontaria (5.a1–5.a4), la persistenza delle risposte confermate in caso di interruzione di rete (E1, RNF_AFF_1) e il completamento con salvataggio cifrato dei risultati (RNF_FUN_4) (UC_PZ_1, RF_PZ_1, RF_PZ_6). Il validatore di univocità dei quesiti (RNF_FUN_2) è interno al Generatore Esercizi e non dipende da input del Paziente, quindi è verificato dai test di unità e non da questa category partition. Unità funzionale da testare: salvaAvanzamento(RispostaEsercizio risposta) di SessioneStimolazione, con verificaRisposta(String risposta) e getAiuto(int livelloAiuto) di Esercizio.

<table>
<thead>
<tr>
<th colspan="3" style="text-align: center;"><strong>Condizione d'ambiente: piano di stimolazione del paziente</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Stato del piano [PS]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Nessun piano assegnato [ERROR]</p></li>
<li><p>Piano in stato "Sospeso" [ERROR]</p></li>
<li><p>Piano in stato "Attivo" [PROPERTY_PS_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Classe non valida: manca il piano prescritto (entry condition UC_PZ_1)</p></li>
<li><p>Classe non valida: il piano non è attivo (entry condition UC_PZ_1)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td style="text-align: center;">Sessione del giorno [SG]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Sessione di oggi già completata [if PROPERTY_PS_OK] [ERROR]</p></li>
<li><p>Nessuna sessione completata oggi [if PROPERTY_PS_OK] [PROPERTY_SG_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Classe non valida: frequenza di una sessione al giorno (UC_PZ_1, frequenza stimata 1/giorno)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Parametro: risposta</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Risposta selezionata [RS]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Nessuna opzione selezionata [ERROR]</p></li>
<li><p>Risposta errata [PROPERTY_RS_ERR]</p></li>
<li><p>Risposta corretta [PROPERTY_RS_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Classe non valida: non c'è una risposta da confermare (passo 5)</p></li>
<li><p>Classe valida: si applica l'aiuto progressivo (passo 6, RF_PZ_6)</p></li>
<li><p>Classe valida (passo 6)</p></li>
</ol></td>
</tr>
<tr>
<td style="text-align: center;">Aiuti già ricevuti [AU]</td>
<td style="text-align: center;"><ol type="1">
<li><p>0 aiuti [if PROPERTY_RS_ERR]</p></li>
<li><p>1 aiuto [if PROPERTY_RS_ERR]</p></li>
<li><p>2 aiuti [if PROPERTY_RS_ERR]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Valore limite inferiore: viene mostrato l'aiuto 1 di 2 (RF_PZ_6)</p></li>
<li><p>Viene mostrato l'aiuto 2 di 2 (RF_PZ_6)</p></li>
<li><p>Valore limite superiore: aiuti esauriti, si passa all'esercizio successivo (RF_PZ_6)</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Condizione d'ambiente: uscita dalla sessione</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Uscita volontaria [US]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Il Paziente preme "Esci" e poi "Conferma uscita" [ERROR]</p></li>
<li><p>Il Paziente non esce dalla sessione, oppure preme "Esci" e poi "Annulla"</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Flusso alternativo 5.a1–5.a4: la sessione non risulta completata</p></li>
<li><p>Classe valida (5.a3: il flusso riprende dal passo 5)</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Condizione d'ambiente: connessione</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Connessione [CN]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Interruzione della connessione durante la sessione, dopo almeno una risposta confermata [ERROR]</p></li>
<li><p>Connessione stabile fino a "Concludi sessione"</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Flusso di errore E1.1–E1.2 (RNF_AFF_1)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
</tbody>
</table>

| **Test Case ID** | **Test Frame** | **Input e Ambiente** | **Esito** | **Oracolo** |
| :---: | :---: | :---: | :---: | --- |
| TC_PZ_1.1 | PS1 | Paziente P02, nessun piano di stimolazione assegnato | **Errore** | Nell'area personale compare "Nessun piano di stimolazione" con il testo "Il medico non ha ancora assegnato un piano di stimolazione." e non c'è il pulsante "Inizia sessione"; una richiesta diretta di avvio è rifiutata (HTTP 404) con messaggio "Non hai ancora un piano di stimolazione assegnato."; nessuna sessione creata su MongoDB. |
| TC_PZ_1.2 | PS2 | Paziente P03, piano di stimolazione in stato "Sospeso" | **Errore** | Nell'area personale compare "Piano sospeso" con il testo "Il tuo piano è sospeso. Contatta il medico per informazioni." e non c'è il pulsante "Inizia sessione"; una richiesta diretta di avvio è rifiutata (HTTP 409) con messaggio "Il tuo piano di stimolazione è al momento sospeso."; nessuna sessione creata su MongoDB. |
| TC_PZ_1.3 | PS3, SG1 | Paziente P01, piano "Attivo", sessione di oggi già completata | **Errore** | Nell'area personale compare "Hai già completato la sessione di oggi" con il testo "Ottimo lavoro! I tuoi risultati sono stati salvati."; una richiesta diretta di avvio è rifiutata (HTTP 409) con messaggio "Hai già completato la sessione di oggi."; nessuna nuova sessione creata. |
| TC_PZ_1.4 | PS3, SG2, RS1 | Paziente P01, piano "Attivo", nessuna sessione oggi; primo esercizio senza alcuna opzione selezionata | **Errore** | Il pulsante "Conferma" resta disabilitato finché non viene selezionata un'opzione; nessuna risposta salvata su MongoDB. |
| TC_PZ_1.5 | PS3, SG2, RS2, AU1, US2, CN2 | Paziente P01, piano "Attivo"; risposta errata al primo tentativo dell'esercizio (0 aiuti ricevuti) | **Corretto** | Risposta salvata come confermata ed errata; compare "Suggerimento (Aiuto 1 di 2):" seguito da un testo che inizia con una frase del catalogo empatico (es. "Nessun problema!", "Ci sei quasi!"); il titolo indica "Secondo tentativo"; nessun suono di allarme né messaggio punitivo (RF_PZ_6, RNF_USA_1); l'esercizio resta lo stesso. |
| TC_PZ_1.6 | PS3, SG2, RS2, AU2, US2, CN2 | Paziente P01, piano "Attivo"; risposta di nuovo errata dopo l'aiuto 1 (1 aiuto ricevuto) | **Corretto** | Risposta salvata come confermata ed errata; compare anche "Suggerimento (Aiuto 2 di 2):" con il secondo aiuto; il titolo indica "Terzo tentativo"; nessun suono di allarme né messaggio punitivo (RF_PZ_6, RNF_USA_1); l'esercizio resta lo stesso. |
| TC_PZ_1.7 | PS3, SG2, RS2, AU3, US2, CN2 | Paziente P01, piano "Attivo"; risposta errata anche dopo l'aiuto 2 (2 aiuti ricevuti) | **Corretto** | Risposta salvata; aiuti esauriti: compare un messaggio empatico del catalogo (es. "Va bene così, passiamo alla prossima.") e viene presentato l'esercizio successivo (passo 6, RF_PZ_6). |
| TC_PZ_1.8 | PS3, SG2, RS3, US1 | Paziente P01, piano "Attivo"; dopo aver confermato almeno una risposta preme "Esci" e poi "Conferma uscita" | **Errore** | Compare la finestra "Vuoi uscire dalla sessione?" con il testo "Le risposte confermate restano salvate, ma la sessione termina qui." e i pulsanti "Annulla" e "Conferma uscita"; dopo la conferma le risposte già confermate restano salvate, la sessione è registrata come interrotta (non completata) e il Paziente torna alla propria area personale; non è prevista la ripresa dal punto di interruzione (5.a4). |
| TC_PZ_1.9 | PS3, SG2, RS3, US2, CN1 | Paziente P01, piano "Attivo"; dopo almeno una risposta confermata la connessione si interrompe e poi torna | **Errore** | Messaggio "Connessione interrotta, risposte confermate salvate"; al ripristino messaggio "Connessione ristabilita: riprendi dall'esercizio corrente"; il 100% delle risposte confermate prima dell'interruzione risulta salvato su MongoDB; la risposta rimasta in sospeso viene inviata di nuovo (anche con il pulsante "Riprova") e la sessione prosegue dal primo esercizio non confermato (E1.1–E1.2, RNF_AFF_1). |
| TC_PZ_1.10 | PS3, SG2, RS3, US2, CN2 | Paziente P01, piano "Attivo", nessuna sessione oggi; risponde correttamente e conferma tutti gli esercizi, poi preme "Concludi sessione" | **Corretto** | Dopo ogni risposta corretta compare un messaggio del catalogo (es. "Ottimo lavoro!", "Molto bene!", "Esatto!") e viene presentato l'esercizio successivo; alla fine compare "Sessione completata correttamente" con "I tuoi risultati sono stati salvati nello storico." e il punteggio ottenuto; su MongoDB la sessione è in stato COMPLETATA con risultati e punteggio cifrati con AES-256 (RNF_FUN_4) e lo storico dell'andamento è aggiornato (passo 8). |

## 7.3. Gestione Questionari

Verifica la compilazione, la validazione dei campi obbligatori, la persistenza delle bozze manuali/automatiche, la gestione dei conflitti tra più tutori e la cifratura AES-256 dei questionari informativi e alimentari.

### 7.3.1. TC_TT_8: Compilazione e invio del questionario informativo da parte del tutore

Verifica l'accesso al paziente associato e la compilazione del questionario informativo da parte del tutore (UC_TT_1, UI_TT_1, RF_TT_8, RF_TT_9), inclusi il controllo degli accessi per ruolo (RNF_FUN_3), la validazione dei campi obbligatori, il blocco in caso di conflitto tra più tutori, la persistenza automatica della bozza in caso di errore di rete (RNF_AFF_2) e l'immodificabilità con cifratura AES-256 (RNF_FUN_4) dopo l'invio definitivo. **Unità funzionale da testare:** inviaQuestionario(String\[\] risposte) di CompilaQuestionarioInformativoControl con completa(risposte) di Questionario.

<table>
<thead>
<tr>
<th colspan="6" style="text-align: center;"><strong>Parametro: risposte</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" style="text-align: center;"><strong>Categoria</strong></td>
<td colspan="3" style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td colspan="2" style="text-align: center;">Campi obbligatori [CO]</td>
<td colspan="3" style="text-align: center;"><ol type="1">
<li><p>Almeno un campo obbligatorio vuoto [if CN_OK] [ERROR]</p></li>
<li><p>Almeno un campo obbligatorio in formato/valore non valido [if CN_OK] [error]</p></li>
<li><p>Tutti i campi obbligatori compilati nel formato corretto [if CN_OK] [property CO_OK]</p></li>
</ol></td>
<td style="text-align: center;"><p>1. Flusso di errore 6.e1–6.e2 (UI_TT_1): campi mancanti evidenziati in rosso e invio bloccato</p>
<p>2. Passo 6 e 6.e1: formato non valido (es. data errata) impedisce l'invio definitivo</p>
<p>3. Unica classe valida per completare e inviare il questionario (passi 6–7)</p></td>
</tr>
<tr>
<td colspan="2" style="text-align: center;">Campi facoltativi [CF]</td>
<td colspan="3" style="text-align: center;"><p>1. Campi facoltativi vuoti [if CO_OK] [single]</p>
<p>2. Campi facoltativi compilati con testo valido [if CO_OK]</p></td>
<td style="text-align: center;"><p>1. Verifica che l'assenza dei campi opzionali non blocchi l'invio (UI_TT_1)</p>
<p>2. Classe valida standard</p></td>
</tr>
<tr>
<td colspan="6" style="text-align: center;"><strong>Condizione di ambiente: associazione</strong></td>
</tr>
<tr>
<td colspan="2" style="text-align: center;"><strong>Categoria</strong></td>
<td colspan="3" style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td colspan="2" style="text-align: center;">Autorizzazione tutore–paziente [AU]</td>
<td colspan="3" style="text-align: center;"><ol type="1">
<li><p>Tutore non associato al paziente [error]</p></li>
<li><p>Tutore associato al paziente e destinatario [property AU_OK]</p></li>
</ol></td>
<td style="text-align: center;"><p>1. Violazione Entry Condition 2 e controllo degli accessi per ruolo (RNF_FUN_3)</p>
<p>2. Unica precondizione valida</p></td>
</tr>
<tr>
<td colspan="6" style="text-align: center;"><strong>Condizione di ambiente: stato</strong></td>
</tr>
<tr>
<td colspan="2" style="text-align: center;"><strong>Categoria</strong></td>
<td colspan="3" style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td colspan="2" style="text-align: center;">Stato questionario corrente [SQ]</td>
<td colspan="3" style="text-align: center;"><ol type="1">
<li><p>Nessun questionario informativo inviato per il paziente [if AU_OK] [error]</p></li>
<li><p>Questionario già nello stato "COMPLETATO" [if AU_OK] [error]</p></li>
<li><p>Questionario nello stato "DA_COMPLETARE" [if AU_OK] [property SQ_OK]</p></li>
</ol></td>
<td style="text-align: center;"><p>1. Violazione Entry Condition 2: nessun questionario da compilare</p>
<p>2. Flusso alternativo 6.a1–6.a2 (conflitto tra più tutori / doppio invio)</p>
<p>3. Unico stato valido per compilazione e invio</p></td>
</tr>
<tr>
<td colspan="6" style="text-align: center;"><strong>Condizione di ambiente: stato</strong></td>
</tr>
<tr>
<td colspan="2" style="text-align: center;"><strong>Categoria</strong></td>
<td colspan="3" style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td colspan="2" style="text-align: center;">Esito Persistenza [CN]</td>
<td colspan="3" style="text-align: center;"><ol type="1">
<li><p>Connessione interrotta durante compilazione/invio [if SQ_OK] [ERROR]</p></li>
<li><p>Connessione attiva e scrittura su MongoDB riuscita [if SQ_OK] [property CN_OK]</p></li>
</ol></td>
<td style="text-align: center;"><p>1. Flusso di errore E1.1–E1.2: invio non riuscito, conservazione ultima bozza in bozzaRisposte (RNF_AFF_2)</p>
<p>2. Condizione valida per il salvataggio definitivo su MongoDB</p></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Test Case ID</strong></td>
<td colspan="2" style="text-align: center;"><strong>Test Frame</strong></td>
<td style="text-align: center;"><strong>Input e Ambiente</strong></td>
<td style="text-align: left;"><strong>Esito</strong></td>
<td style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>TC_TT_8.1</strong></td>
<td colspan="2" style="text-align: center;">AU2, SQ3, CN2, CO3, CF2</td>
<td style="text-align: center;">risposte = ["12/03/2022", "Malattia di Alzheimer, fase lieve", "Donepezil 10 mg, una volta al giorno", "Nessuna", "Difficoltà nelle ore serali"]; tutore associato, stato = "DA_COMPLETARE", connessione attiva.</td>
<td style="text-align: center;"><strong>Corretto</strong></td>
<td style="text-align: center;">Risposte salvate e cifrate con AES-256 (RNF_FUN_4) nel campo risposte su MongoDB, stato aggiornato a "COMPLETATO" (immodificabile) con dataCompletamento, messaggio "Questionario completato il gg/mm/aaaa. Le risposte non sono più modificabili." con i campi in sola lettura (UI_TT_1) e risposte consultabili dal medico (RF_MD_8).</td>
</tr>
<tr>
<td style="text-align: center;"><strong>TC_TT_8.2</strong></td>
<td colspan="2" style="text-align: center;">AU2, SQ3, CN2, CO3, CF1 [SINGLE]</td>
<td style="text-align: center;">risposte = ["12/03/2022", "Malattia di Alzheimer, fase lieve", "Donepezil 10 mg, una volta al giorno", "Nessuna", ""] (nota facoltativa vuota); tutore associato, stato = "DA_COMPLETARE", connessione attiva.</td>
<td style="text-align: center;"><strong>Corretto</strong></td>
<td style="text-align: center;">Questionario validato, cifrato con AES-256 e salvato con stato = "COMPLETATO" anche in assenza del campo opzionale; messaggio di conferma mostrato al tutore.</td>
</tr>
<tr>
<td style="text-align: center;"><strong>TC_TT_8.3</strong></td>
<td colspan="2" style="text-align: center;">AU1 [ERROR]</td>
<td style="text-align: center;">Stessi input validi di TC_TT_8.1; tutore <strong>non associato</strong> al paziente destinatario, stato = "DA_COMPLETARE", connessione attiva.</td>
<td style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Richiesta rifiutata (HTTP 403) con messaggio "Accesso negato: il questionario non è tra quelli a te destinati." (RNF_FUN_3); aprendo il paziente P04 la pagina mostra "Accesso negato: il paziente non è associato al tuo profilo."; nessuna lettura o scrittura su MongoDB.</td>
</tr>
<tr>
<td style="text-align: center;"><strong>TC_TT_8.4</strong></td>
<td colspan="2" style="text-align: center;">SQ1 [ERROR]</td>
<td style="text-align: center;">Tutore associato al paziente; <strong>nessun questionario</strong> informativo inviato dal medico per quel paziente, connessione attiva.</td>
<td style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Pulsante "Compila Questionario Medico" non presente nella pagina <em>"Questionari"</em> del paziente P02 (UI_TT_1); nessuna operazione eseguita su MongoDB.</td>
</tr>
<tr>
<td style="text-align: center;"><strong>TC_TT_8.5</strong></td>
<td colspan="2" style="text-align: center;">SQ2 [ERROR]</td>
<td style="text-align: center;">Stessi input validi di TC_TT_8.1; tutore associato, ma questionario <strong>già in stato "COMPLETATO"</strong> (inviato da un altro tutore), connessione attiva.</td>
<td style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Invio bloccato (UC_TT_1 passo 6.a2) con messaggio "Il questionario è già stato completato"; modulo impostato in sola lettura e risposte precedenti invariate su MongoDB.</td>
</tr>
<tr>
<td style="text-align: center;"><strong>TC_TT_8.6</strong></td>
<td colspan="2" style="text-align: center;">CN1 [ERROR]</td>
<td style="text-align: center;">risposte = ["12/03/2022", "Malattia di Alzheimer, fase lieve", "Donepezil 10 mg, una volta al giorno", "Nessuna", ""]; tutore associato, stato = "DA_COMPLETARE", <strong>interruzione di rete</strong> durante l'invio.</td>
<td style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Invio definitivo non riuscito (UC_TT_1 E1.1–E1.2); il sistema segnala la disconnessione, conserva il 100% dell'ultima bozza salvata automaticamente in bozzaRisposte (RNF_AFF_2) e la ripristina al ripristino della connessione mantenendo stato = "DA_COMPLETARE".</td>
</tr>
<tr>
<td style="text-align: center;"><strong>TC_TT_8.7</strong></td>
<td colspan="2" style="text-align: center;">CO1 [ERROR]</td>
<td style="text-align: center;">risposte = ["", "", "Donepezil 10 mg, una volta al giorno", "", ""] (campi obbligatori mancanti); tutore associato, stato = "DA_COMPLETARE", connessione attiva.</td>
<td style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Salvataggio definitivo bloccato (UC_TT_1 6.e1–6.e2, UI_TT_1); campi obbligatori vuoti evidenziati in rosso ("Questa risposta è obbligatoria." / "Scegli una risposta.") con il messaggio "Il questionario non è stato inviato: 3 risposte da correggere."; se la richiesta arriva comunque al server, è rifiutata (HTTP 400) con messaggio "Controlla i campi evidenziati."; stato invariato ("DA_COMPLETARE").</td>
</tr>
<tr>
<td style="text-align: center;">TC_TT_8.8</td>
<td colspan="2" style="text-align: center;">CO2 [ERROR]</td>
<td style="text-align: center;">risposte = ["32/13/2026", "Malattia di Alzheimer, fase lieve", "Donepezil 10 mg, una volta al giorno", "Nessuna", ""] (data malformata); tutore associato, stato = "DA_COMPLETARE", connessione attiva.</td>
<td style="text-align: center;"><strong>Errore</strong></td>
<td style="text-align: center;">Salvataggio definitivo bloccato (UC_TT_1 passo 6 e 6.e1–6.e2); campo Data della diagnosi evidenziato in rosso con messaggio "Inserisci una data valida (GG/MM/AAAA)." e il messaggio "Il questionario non è stato inviato: 1 risposta da correggere."; stato invariato ("DA_COMPLETARE").</td>
</tr>
</tbody>
</table>

### 7.3.2. TC_PZ_4: Compilazione e invio del questionario alimentare da parte del paziente

Verifica la compilazione del questionario alimentare inviato dal Nutrizionista al Paziente (UC_PZ_2, RF_PZ_4): la disponibilità del questionario (inviato e non ancora compilato), l'uscita volontaria con salvataggio della bozza (4.a1–4.a4, RNF_AFF_2), la conservazione delle risposte in caso di interruzione di rete (E1.1–E1.2, RNF_AFF_2), il controllo dei campi obbligatori e della validità delle risposte (5.e1–5.e3) e l'invio definitivo con salvataggio cifrato delle risposte (RNF_FUN_4). Unità funzionale da testare: invia() e salvaBozza() di Questionario (Class Diagram).

<table>
<thead>
<tr>
<th colspan="3" style="text-align: center;"><strong>Condizione d'ambiente: questionario alimentare del paziente</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Questionario alimentare [QA]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Nessun questionario alimentare inviato dal Nutrizionista al Paziente [ERROR]</p></li>
<li><p>Questionario alimentare già compilato (stato "Completato") [ERROR]</p></li>
<li><p>Questionario alimentare inviato e non ancora compilato (stato "Da completare") [PROPERTY_QA_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Classe non valida: manca il questionario inviato dal Nutrizionista (entry condition UC_PZ_2)</p></li>
<li><p>Classe non valida: il questionario è già stato compilato (entry condition UC_PZ_2)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Condizione d'ambiente: uscita dalla compilazione</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Uscita volontaria [US]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Il Paziente preme "Chiudi" e poi "Conferma uscita" [if PROPERTY_QA_OK] [ERROR]</p></li>
<li><p>Il Paziente non esce dalla compilazione, oppure preme "Chiudi" e poi "Annulla" [if PROPERTY_QA_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Flusso alternativo 4.a1–4.a4: il questionario non risulta completato, resta salvata la bozza (RNF_AFF_2)</p></li>
<li><p>Classe valida (4.a3: si ritorna al passo 4)</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Condizione d'ambiente: connessioneDB</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Connessione [CN]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Interruzione della connessione durante la compilazione (passi 4–6) [if PROPERTY_QA_OK] [ERROR]</p></li>
<li><p>Connessione stabile fino al messaggio di conferma [if PROPERTY_QA_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Flusso di errore E1.1–E1.2 (RNF_AFF_2)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Parametro: risposte del questionario</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Risposte [RQ]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Almeno una domanda obbligatoria senza risposta [if PROPERTY_QA_OK] [ERROR]</p></li>
<li><p>Almeno una risposta non valida: scelta non prevista tra le opzioni o testo oltre 2000 caratteri [if PROPERTY_QA_OK] [errore]</p></li>
<li><p>Tutte le domande obbligatorie con una risposta valida [if PROPERTY_QA_OK] [PROPERTY_RQ_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Classe non valida: campo obbligatorio vuoto (5.e1–5.e2)</p></li>
<li><p>Classe non valida: campo non valido (5.e1–5.e2)</p></li>
<li><p>Classe valida (passo 6)</p></li>
</ol></td>
</tr>
</tbody>
</table>

| **Test Case ID** | **Test Frame** | **Input e Ambiente** | **Esito** | **Oracolo** |
| :---: | :---: | :---: | :---: | --- |
| TC_PZ_4.1 | QA1 | Paziente P02, nessun questionario alimentare inviato dal Nutrizionista | **Errore** | Nell'area personale non compare il pulsante "Compila questionario alimentare"; la richiesta GET /api/patient/questionnaires restituisce HTTP 200 con elenco vuoto ({"questionari":\[\]}); nessun questionario da compilare. |
| TC_PZ_4.2 | QA2 | Paziente P03, questionario alimentare Q03 già in stato "Completato" | **Errore** | Nell'area personale non compare il pulsante "Compila questionario alimentare"; aprendo direttamente il questionario Q03 compare "Questionario completato il gg/mm/aaaa. Le risposte non sono più modificabili." con i campi in sola lettura, il solo pulsante "Torna alla home" e nessun pulsante "Conferma e Invia"; una richiesta diretta di invio è rifiutata (HTTP 409) con messaggio "Il questionario è già stato completato."; le risposte salvate non cambiano. |
| TC_PZ_4.3 | QA3, US1 | Paziente P01, questionario Q01 "Da completare"; risponde solo alla prima domanda, preme "Chiudi" e poi "Conferma uscita" | **Errore** | Compare la finestra "Conferma uscita" con il testo "Vuoi uscire dal questionario? Salviamo le tue risposte come bozza: potrai continuare quando vuoi." e i pulsanti "Annulla" e "Conferma uscita"; dopo la conferma il Paziente torna alla propria area personale, dove il pulsante "Compila questionario alimentare" è ancora presente; su MongoDB il questionario resta "Da completare" con la bozza delle risposte salvata e cifrata con AES-256; riaprendo il questionario la risposta inserita è ripristinata (4.a4, RNF_AFF_2). |
| TC_PZ_4.4 | QA3, US2, CN1 | Paziente P01, questionario Q01 "Da completare"; durante la compilazione la connessione si interrompe e poi torna | **Errore** | Durante l'interruzione compare l'avviso "Sei offline. Le risposte restano in questa pagina ma non sono salvate: appena torna la connessione le salviamo come bozza."; premendo "Conferma e Invia" compare "Servizio non raggiungibile: le risposte restano qui, controlla la connessione e riprova." e il questionario non risulta inviato (resta "Da completare"); al ripristino l'avviso scompare, compare "Bozza salvata alle hh:mm." e la bozza cifrata contiene il 100% delle risposte inserite; il Paziente può continuare e inviare il questionario (E1.1–E1.2, RNF_AFF_2). |
| TC_PZ_4.5 | QA3, US2, CN2, RQ1 | Paziente P01, questionario Q01 "Da completare"; una domanda obbligatoria a risposta libera e una a scelta multipla lasciate senza risposta | **Errore** | Salvataggio definitivo interrotto: compare "Il questionario non è stato inviato: 2 risposte da correggere."; sotto la domanda a risposta libera compare in rosso "Questa risposta è obbligatoria." (campo con bordo rosso) e sotto quella a scelta multipla "Scegli una risposta."; il cursore si sposta sul primo campo da correggere; il questionario resta "Da completare" (5.e1–5.e2). |
| TC_PZ_4.6 | QA3, US2, CN2, RQ2 | Paziente P01, questionario Q01 "Da completare"; risposta alla domanda a scelta multipla non prevista tra le opzioni | **Errore** | L'invio è rifiutato (HTTP 400) con messaggio "Controlla i campi evidenziati." e, per la domanda a scelta multipla, "Scegli una delle opzioni indicate."; con una risposta di 2001 caratteri l'invio è rifiutato (HTTP 400) con "Scrivi al massimo 2000 caratteri."; il questionario resta "Da completare" (5.e1–5.e2). |
| TC_PZ_4.7 | QA3, US2, CN2, RQ3 | Paziente P01, questionario Q01 "Da completare"; tutte le domande obbligatorie con una risposta valida | **Corretto** | Compare il messaggio di conferma "Questionario completato il gg/mm/aaaa. Le risposte non sono più modificabili." con i campi in sola lettura e il pulsante "Torna alla home"; su MongoDB il questionario è in stato "Completato" con le risposte cifrate con AES-256 (RNF_FUN_4) e la data di completamento, e la bozza è eliminata; nell'area personale il pulsante "Compila questionario alimentare" non compare più; il Nutrizionista associato vede il questionario tra i "Completati" con la data di completamento (passo 6). |

## 7.4. Gestione Nutrizionale

Verifica la redazione, validazione e pubblicazione del piano alimentare settimanale personalizzato da parte del nutrizionista associato al paziente.

### 7.4.1. TC_NT_1: Creazione e pubblicazione del piano alimentare personalizzato

Verifica la creazione e la pubblicazione del piano alimentare personalizzato da parte del Nutrizionista (UC_NT_1, RF_NT_1): l'accesso consentito solo al Nutrizionista associato al paziente (RNF_FUN_3), il limite di un piano alimentare per paziente (entry condition 3), l'annullamento della creazione (7.a1–7.a2), il controllo dei pasti (alimenti e porzioni) e delle raccomandazioni idriche e nutrizionali (8.e1–8.e2), l'errore di connessione durante il salvataggio (9.e1–9.e2) e la pubblicazione con salvataggio cifrato del piano (RNF_FUN_4). La consultazione delle risposte al questionario alimentare (passo 4, 4.a1, 4.e1) appartiene al caso d'uso VisualizzaRisposteQuestionarioAlimentare (RF_NT_2, extension point) e non è un parametro di questa unità. Unità funzionale da testare: salvaPiano(pasti, raccomandazioniIdriche, raccomandazioniNutrizionali) di PianoAlimentare (Class Diagram).

<table>
<thead>
<tr>
<th colspan="3" style="text-align: center;"><strong>Condizione d'ambiente: paziente selezionato</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Paziente associato [AS]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Paziente non associato al Nutrizionista autenticato [errore]</p></li>
<li><p>Paziente associato al Nutrizionista autenticato [PROPERTY_AS_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Classe non valida: accesso consentito solo al Nutrizionista associato (entry condition 2, RNF_FUN_3)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td style="text-align: center;">Piano alimentare già presente [PE]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Il paziente ha già un piano alimentare [if PROPERTY_AS_OK] [errore]</p></li>
<li><p>Il paziente non ha un piano alimentare [if PROPERTY_AS_OK] [PROPERTY_PE_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Classe non valida: al massimo un piano alimentare per paziente (entry condition 3)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Condizione d'ambiente: annullamento</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Annullamento [AN]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Il Nutrizionista preme "Annulla" [if PROPERTY_PE_OK] [errore]</p></li>
<li><p>Il Nutrizionista preme "Pubblica piano alimentare" [if PROPERTY_PE_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Flusso alternativo 7.a1–7.a2: nessun piano alimentare creato</p></li>
<li><p>Classe valida (passo 7)</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Parametro: pasti</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Pasti [PA]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Nessun pasto compilato [if PROPERTY_PE_OK] [ERROR]</p></li>
<li><p>Almeno una riga di un pasto con alimento senza porzione o porzione senza alimento [if PROPERTY_PE_OK] [ERROR]</p></li>
<li><p>Almeno un alimento o una porzione oltre 200 caratteri [if PROPERTY_PE_OK] [ERROR]</p></li>
<li><p>Almeno un pasto, con alimento e porzione (fino a 200 caratteri) in ogni riga [if PROPERTY_PE_OK] [PROPERTY_PA_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Classe non valida: il piano deve contenere almeno un pasto (8.e1)</p></li>
<li><p>Classe non valida: ogni alimento deve avere la sua porzione (8.e1)</p></li>
<li><p>Classe non valida: valore oltre il limite (8.e1)</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Parametro: raccomandazioni idriche e nutrizionali</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Raccomandazioni [RN]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Raccomandazioni idriche o nutrizionali oltre 2000 caratteri [if PROPERTY_PA_OK] [errore]</p></li>
<li><p>Raccomandazioni vuote o fino a 2000 caratteri [if PROPERTY_PA_OK] [PROPERTY_RN_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Classe non valida: valore oltre il limite (8.e1)</p></li>
<li><p>Classe valida: le raccomandazioni sono facoltative</p></li>
</ol></td>
</tr>
<tr>
<td colspan="3" style="text-align: center;"><strong>Condizione d'ambiente: connessione</strong></td>
</tr>
<tr>
<td style="text-align: center;"><strong>Categoria</strong></td>
<td style="text-align: center;"><strong>Scelta</strong></td>
<td style="text-align: center;"><strong>Motivo</strong></td>
</tr>
<tr>
<td style="text-align: center;">Connessione [CS]</td>
<td style="text-align: center;"><ol type="1">
<li><p>Errore di connessione durante il salvataggio [if PROPERTY_RN_OK] [ERROR]</p></li>
<li><p>Connessione stabile [if PROPERTY_RN_OK]</p></li>
</ol></td>
<td style="text-align: center;"><ol type="1">
<li><p>Flusso di errore 9.e1–9.e2</p></li>
<li><p>Classe valida</p></li>
</ol></td>
</tr>
</tbody>
</table>

| **Test Case ID** | **Test Frame** | **Input e Ambiente** | **Esito** | **Oracolo** |
| :---: | :---: | :---: | :---: | --- |
| TC_NT_1.1 | AS1 | Nutrizionista N01; paziente P04 non associato a N01 | **Errore** | La scheda del paziente P04 mostra "Accesso negato: il paziente non è associato al tuo profilo."; la richiesta di creazione del piano è rifiutata (HTTP 403) con lo stesso messaggio; nessun piano alimentare creato su MongoDB (RNF_FUN_3). |
| TC_NT_1.2 | AS2, PE1 | Nutrizionista N01; paziente P02 associato, con piano alimentare già presente | **Errore** | Nella scheda del paziente P02 non compare il pulsante "Crea piano alimentare" ma solo "Apri piano alimentare"; la richiesta di creazione è rifiutata (HTTP 409) con messaggio "Il paziente ha già un piano alimentare. Per cambiarlo usa Modifica piano alimentare."; il piano esistente resta invariato. |
| TC_NT_1.3 | AS2, PE2, AN1 | Nutrizionista N01; paziente P01 associato, senza piano; compila un pasto e preme "Annulla" | **Errore** | I dati inseriti sono scartati e nessun piano alimentare viene creato su MongoDB; il Nutrizionista torna alla scheda del paziente P01, che mostra ancora "Il paziente non ha ancora un piano alimentare." e il pulsante "Crea piano alimentare"; premendolo di nuovo il modulo è vuoto (7.a1–7.a2). |
| TC_NT_1.4 | AS2, PE2, AN2, PA1 | Nutrizionista N01, paziente P01; nessun pasto compilato | **Errore** | Pubblicazione bloccata: compare "Il piano non è stato pubblicato: 1 punto da correggere." e, sotto i pasti, "Inserisci almeno un pasto nel piano alimentare."; nessun piano alimentare creato (8.e1). |
| TC_NT_1.5 | AS2, PE2, AN2, PA2 | Nutrizionista N01, paziente P01; Colazione di lunedì con un alimento senza porzione | **Errore** | Pubblicazione bloccata: compare "Il piano non è stato pubblicato: 1 punto da correggere."; viene aperta la scheda di Lunedì e sotto "Colazione di lunedì", evidenziata in rosso, compare "Compila alimento e porzione in ogni riga."; nessun piano alimentare creato (8.e1). |
| TC_NT_1.6 | AS2, PE2, AN2, PA3 | Nutrizionista N01, paziente P01; un alimento di 201 caratteri | **Errore** | Nella GUI i campi alimento e porzione accettano al massimo 200 caratteri; la richiesta con un alimento di 201 caratteri è rifiutata (HTTP 400) con messaggio "Controlla i campi evidenziati." e, per Colazione di lunedì, "Ogni alimento e porzione può avere al massimo 200 caratteri."; nessun piano alimentare creato (8.e1). |
| TC_NT_1.7 | AS2, PE2, AN2, PA4, RN1 | Nutrizionista N01, paziente P01; pasti validi, raccomandazioni idriche di 2001 caratteri | **Errore** | Nella GUI i campi delle raccomandazioni accettano al massimo 2000 caratteri; la richiesta con raccomandazioni idriche di 2001 caratteri è rifiutata (HTTP 400) con messaggio "Controlla i campi evidenziati." e, per le raccomandazioni idriche, "Scrivi al massimo 2000 caratteri."; nessun piano alimentare creato (8.e1). |
| TC_NT_1.8 | AS2, PE2, AN2, PA4, RN2, CS1 | Nutrizionista N01, paziente P01; dati validi, connessione interrotta durante la pubblicazione | **Errore** | Pubblicazione bloccata: compare "Servizio non raggiungibile, controlla la connessione e riprova."; tutti i dati inseriti restano nel modulo e nessun piano alimentare viene creato; ripristinata la connessione, premendo di nuovo "Pubblica piano alimentare" il piano viene pubblicato (9.e1–9.e2). |
| TC_NT_1.9 | AS2, PE2, AN2, PA4, RN2, CS2 | Nutrizionista N01, paziente P01; pasti di più giorni con alimento e porzione, raccomandazioni idriche e nutrizionali compilate | **Corretto** | Compare "Piano alimentare pubblicato." con "I pasti e le raccomandazioni sono salvati nel piano del paziente." e il pulsante "Torna ai pazienti"; su MongoDB il piano è salvato con la data di creazione, con alimenti, porzioni e raccomandazioni cifrati con AES-256 (RNF_FUN_4); la scheda del paziente mostra "Apri piano alimentare"; il piano è consultabile dal paziente P01 (RF_PZ_3) e dal tutore associato (RF_TT_1) (passo 9). |
