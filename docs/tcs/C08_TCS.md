![Logo MindCompanion](images/fig_01.png)

# Test Case Specifications

| **Riferimento** | C08_TCS |
| --- | --- |
| **Versione** | 1.0 |
| **Data** | 04/12/2026 |
| **Destinatario** | RSA; Cooperative; Enti Pubblici; |
| **Presentato da** | Gianluca Scisciolo, Gabriele Santoro, Francesco Rao |
| **Approvato da** |  |

---

## Sommario

- [Introduzione](#introduzione)
  - [Riferimenti](#riferimenti)
- [Test Case Specifications](#test-case-specifications-1)
  - [2.1 Gestione Utenza e Autenticazione](#21-gestione-utenza-e-autenticazione)
    - [2.1.1 TC_AD_8: Assegnazione associazioni tra paziente e figure di supporto](#211-tc_ad_8-assegnazione-associazioni-tra-paziente-e-figure-di-supporto)
  - [2.2 Gestione Stimolazione Cognitiva](#22-gestione-stimolazione-cognitiva)
    - [2.2.1 TC_MD_1: Creazione del piano di stimolazione cognitiva](#221-tc_md_1-creazione-del-piano-di-stimolazione-cognitiva)
    - [2.2.2 TC_MD_4: Revisione del piano di stimolazione cognitiva](#222-tc_md_4-revisione-del-piano-di-stimolazione-cognitiva)
    - [2.2.3 TC_PZ_1: Svolgimento della sessione di stimolazione cognitiva e aiuto progressivo](#223-tc_pz_1-svolgimento-della-sessione-di-stimolazione-cognitiva-e-aiuto-progressivo)
  - [2.3 Gestione Questionari](#23-gestione-questionari)
    - [2.3.1 TC_TT_8: Compilazione e invio del questionario informativo da parte del tutore](#231-tc_tt_8-compilazione-e-invio-del-questionario-informativo-da-parte-del-tutore)
    - [2.3.2 TC_PZ_4: Compilazione e invio del questionario alimentare da parte del paziente](#232-tc_pz_4-compilazione-e-invio-del-questionario-alimentare-da-parte-del-paziente)
  - [2.4 Gestione Nutrizionale](#24-gestione-nutrizionale)
    - [2.4.1 TC_NT_1: Creazione e pubblicazione del piano alimentare personalizzato](#241-tc_nt_1-creazione-e-pubblicazione-del-piano-alimentare-personalizzato)

---

# Introduzione

Questo documento mostra la specifica e la pianificazione dei Test Case individuati nel Test Plan, cioè l’insieme degli input e dei risultati attesi, utili per mettere alla prova le componenti del nostro sistema. Ogni Test Case ID verrà identificato in modo univoco dalla stringa TC\_\[A\].\[B\], dove:

● A è una stringa costituita da \[attore\]\_\[numero\] del Requisito funzionale di riferimento per la funzionalità che si vuole testare;

● B per il numero progressivo assegnato. Per quanto riguarda i Test Case Specifications, essi saranno identificati dalla stringa TCS\_\[C\]\_X, dove:

● C è la sigla che individua il sottosistema di appartenenza;

● X è un numero intero progressivo.

## Riferimenti

● Documento di Test Plan relativo a questo progetto

# Test Case Specifications

## **2.1 Gestione Utenza e Autenticazione**

### **2.1.1 TC_AD_8: Assegnazione associazioni tra paziente e figure di supporto**

#### **2.2.1.1 TC_AD_8.1**

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID:</strong></th>
<th style="text-align: center;"><strong>TC_AD_8.1</strong></th>
<th style="text-align: center;"><strong>Test Frame:</strong></th>
<th style="text-align: center;"><strong>PZ3, RS2, CR3, UD2, UA2, VC1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">L'amministratore è autenticato e si trova nella pagina Elenco utenti. Sono registrati il paziente P01, i medici M01 e M02, i nutrizionisti N01 e N02 e i tutori T01 e T02. P01 non ha associazioni.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. L'amministratore preme "Gestisci associazioni" nella pagina Elenco utenti.</p>
<p>2. Nel campo "Paziente" seleziona P01.</p>
<p>3. Nel campo "Figura da associare" seleziona Medico.</p>
<p>4. Nel campo "Utente da associare" seleziona M01.</p>
<p>5. L'amministratore preme "Associa".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Associazione P01–M01 salvata su MongoDB; messaggio "Associazione creata correttamente."; all'amministratore sono mostrati solo i dati anagrafici (RNF_FUN_3).</td>
</tr>
</tbody>
</table>

#### **2.2.1.2 TC_AD_8.2**

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_AD_8.2</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>PZ3, RS3, CR3, UD2, UA2, VC3</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">L'amministratore è autenticato e si trova nella pagina Elenco utenti. Sono registrati il paziente P01, i medici M01 e M02, i nutrizionisti N01 e N02 e i tutori T01 e T02. P01 non ha associazioni.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. L'amministratore preme "Gestisci associazioni" nella pagina Elenco utenti.</p>
<p>2. Nel campo "Paziente" seleziona P01.</p>
<p>3. Nel campo "Figura da associare" seleziona Nutrizionista.</p>
<p>4. Nel campo "Utente da associare" seleziona N01.</p>
<p>5. L'amministratore preme "Associa".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Associazione P01–N01 salvata su MongoDB; messaggio "Associazione creata correttamente."; all'amministratore sono mostrati solo i dati anagrafici (RNF_FUN_3).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_AD_8.3</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>PZ3, RS4, CR3, UD2, UA2, VC5</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">L'amministratore è autenticato e si trova nella pagina Elenco utenti. Sono registrati il paziente P01, i medici M01 e M02, i nutrizionisti N01 e N02 e i tutori T01 e T02. P01 non ha associazioni.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. L'amministratore preme "Gestisci associazioni" nella pagina Elenco utenti.</p>
<p>2. Nel campo "Paziente" seleziona P01.</p>
<p>3. Nel campo "Figura da associare" seleziona Tutore.</p>
<p>4. Nel campo "Utente da associare" seleziona T01.</p>
<p>5. L'amministratore preme "Associa".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Associazione P01–T01 salvata su MongoDB; messaggio "Associazione creata correttamente."; all'amministratore sono mostrati solo i dati anagrafici (RNF_FUN_3).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_AD_8.4</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>PZ3, RS4, CR3, UD2, UA2, VC6</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">L'amministratore è autenticato e si trova nella pagina Elenco utenti. Sono registrati il paziente P01, i medici M01 e M02, i nutrizionisti N01 e N02 e i tutori T01 e T02. P01 è già associato al tutore T01.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. L'amministratore preme "Gestisci associazioni" nella pagina Elenco utenti.</p>
<p>2. Nel campo "Paziente" seleziona P01.</p>
<p>3. Nel campo "Figura da associare" seleziona Tutore.</p>
<p>4. Nel campo "Utente da associare" seleziona T02.</p>
<p>5. L'amministratore preme "Associa".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Associazione P01–T02 salvata su MongoDB; messaggio "Associazione creata correttamente."; all'amministratore sono mostrati solo i dati anagrafici (RNF_FUN_3). P01 risulta associato a 2 tutori.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_AD_8.5</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>PZ1 [ERROR]</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">L'amministratore è autenticato e si trova nella pagina Elenco utenti. Sono registrati il paziente P01, i medici M01 e M02, i nutrizionisti N01 e N02 e i tutori T01 e T02. Nessun utente è registrato con id P99.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">1. Viene inviata direttamente la richiesta POST /api/admin/associazioni con pazienteId = P99, ruolo = MEDICO, utenteId = M01 (la GUI elenca solo pazienti registrati).</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Richiesta rifiutata (HTTP 404) con messaggio "Il paziente selezionato non esiste."; nessuna associazione creata su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_AD_8.6</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>PZ2 [ERROR]</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">L'amministratore è autenticato e si trova nella pagina Elenco utenti. Sono registrati il paziente P01, i medici M01 e M02, i nutrizionisti N01 e N02 e i tutori T01 e T02.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">1. Viene inviata direttamente la richiesta POST /api/admin/associazioni con pazienteId = M02, ruolo = MEDICO, utenteId = M01 (il campo "Paziente" della GUI elenca solo utenti con ruolo Paziente).</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Richiesta rifiutata (HTTP 404) con messaggio "Il paziente selezionato non esiste."; nessuna associazione creata su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_AD_8.7</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>RS1 [ERROR]</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">L'amministratore è autenticato e si trova nella pagina Elenco utenti. Sono registrati il paziente P01, i medici M01 e M02, i nutrizionisti N01 e N02 e i tutori T01 e T02. P01 non ha associazioni.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">1. Viene inviata direttamente la richiesta POST /api/admin/associazioni con pazienteId = P01, ruolo = assente, utenteId = M01 (nella GUI il campo "Figura da associare" ha sempre un valore preselezionato).</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Richiesta rifiutata (HTTP 400) con messaggio "Paziente, utente o ruolo non validi."; nessuna associazione creata su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_AD_8.8</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>CR1 [ERROR]</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">L'amministratore è autenticato e si trova nella pagina Elenco utenti. Sono registrati il paziente P01, i medici M01 e M02, i nutrizionisti N01 e N02 e i tutori T01 e T02. P01 non ha associazioni.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. L'amministratore preme "Gestisci associazioni" nella pagina Elenco utenti.</p>
<p>2. Nel campo "Paziente" seleziona P01.</p>
<p>3. Nel campo "Figura da associare" seleziona Medico.</p>
<p>4. Nel campo "Utente da associare" lascia "Seleziona un utente…" e tenta di premere "Associa".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Pulsante "Associa" disabilitato (UC_AD_1 passo 6); nessuna associazione creata su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_AD_8.9</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>CR2 [ERROR]</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">L'amministratore è autenticato e si trova nella pagina Elenco utenti. Sono registrati il paziente P01, i medici M01 e M02, i nutrizionisti N01 e N02 e i tutori T01 e T02. P01 non ha associazioni.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">1. Viene inviata direttamente la richiesta POST /api/admin/associazioni con pazienteId = P01, ruolo = MEDICO, utenteId = N01 (il campo "Utente da associare" della GUI elenca solo utenti del ruolo selezionato).</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Richiesta rifiutata (HTTP 400) con messaggio "L'utente selezionato non appartiene al ruolo richiesto."; nessuna associazione creata su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_AD_8.10</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>UD1 [ERROR]</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">L'amministratore è autenticato e si trova nella pagina Elenco utenti. Sono registrati il paziente P01, i medici M01 e M02 e i tutori T01 e T02; non è registrato alcun nutrizionista. P01 non ha associazioni.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. L'amministratore preme "Gestisci associazioni" nella pagina Elenco utenti.</p>
<p>2. Nel campo "Paziente" seleziona P01.</p>
<p>3. Nel campo "Figura da associare" seleziona Nutrizionista.</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Messaggio informativo "Nessun utente registrato con ruolo nutrizionista." (UC_AD_1 flusso 4.a1); campo "Utente da associare" e pulsante "Associa" disabilitati; nessuna associazione creata su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_AD_8.11</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>UA1 [ERROR]</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">L'amministratore è autenticato e si trova nella pagina Elenco utenti. Sono registrati il paziente P01, i medici M01 e M02, i nutrizionisti N01 e N02 e i tutori T01 e T02. P01 è già associato al tutore T01.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. L'amministratore preme "Gestisci associazioni" nella pagina Elenco utenti.</p>
<p>2. Nel campo "Paziente" seleziona P01.</p>
<p>3. Nel campo "Figura da associare" seleziona Tutore.</p>
<p>4. Nel campo "Utente da associare" seleziona T01.</p>
<p>5. L'amministratore preme "Associa".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Operazione bloccata (UC_AD_1 passo 8.e1): messaggio di errore "Questo tutore è già associato al paziente."; MongoDB invariato.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_AD_8.12</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>VC2 [ERROR]</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">L'amministratore è autenticato e si trova nella pagina Elenco utenti. Sono registrati il paziente P01, i medici M01 e M02, i nutrizionisti N01 e N02 e i tutori T01 e T02. P01 è già associato al medico M01.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. L'amministratore preme "Gestisci associazioni" nella pagina Elenco utenti.</p>
<p>2. Nel campo "Paziente" seleziona P01.</p>
<p>3. Nel campo "Figura da associare" seleziona Medico.</p>
<p>4. Nel campo "Utente da associare" seleziona M02.</p>
<p>5. L'amministratore preme "Associa".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Violazione cardinalità (UC_AD_1 passo 8.e1): messaggio di errore "Il paziente ha già un medico associato. Rimuovi o sostituisci l'associazione esistente."; P01 resta associato a M01.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_AD_8.13</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>VC4 [ERROR]</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">L'amministratore è autenticato e si trova nella pagina Elenco utenti. Sono registrati il paziente P01, i medici M01 e M02, i nutrizionisti N01 e N02 e i tutori T01 e T02. P01 è già associato al nutrizionista N01.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. L'amministratore preme "Gestisci associazioni" nella pagina Elenco utenti.</p>
<p>2. Nel campo "Paziente" seleziona P01.</p>
<p>3. Nel campo "Figura da associare" seleziona Nutrizionista.</p>
<p>4. Nel campo "Utente da associare" seleziona N02.</p>
<p>5. L'amministratore preme "Associa".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Violazione cardinalità (UC_AD_1 passo 8.e1): messaggio di errore "Il paziente ha già un nutrizionista associato. Rimuovi o sostituisci l'associazione esistente."; P01 resta associato a N01.</td>
</tr>
</tbody>
</table>

## **2.2 Gestione Stimolazione Cognitiva**

### **2.2.1 TC_MD_1: Creazione del piano di stimolazione cognitiva**

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_1.1</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, senza piano di stimolazione), P02 (associato al medico M02) e P03 (associato a M01, con piano di stimolazione "Attivo"). Connessione al database attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">1. Viene inviata direttamente la richiesta POST /api/doctor/patients/P02/stimulation-plan con livelloDifficolta = 3 e numeroEsercizi = 10 (la sezione "I miei pazienti" elenca solo i pazienti associati a M01).</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Richiesta rifiutata (HTTP 403) con messaggio "Accesso negato: il paziente non è associato al tuo profilo." (RNF_FUN_3); nessun piano creato su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_1.2</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, senza piano di stimolazione), P02 (associato al medico M02) e P03 (associato a M01, con piano di stimolazione "Attivo"). Connessione al database attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il medico cerca il paziente P03 per nome o codice fiscale e lo seleziona.</p>
<p>2. Il medico controlla le azioni disponibili nella scheda del paziente.</p>
<p>3. Viene inviata direttamente la richiesta POST /api/doctor/patients/P03/stimulation-plan con livelloDifficolta = 3 e numeroEsercizi = 10.</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il pulsante "Aggiungi piano stimolazione" non è mostrato (NOTE di UC_MD_2); la richiesta diretta è rifiutata (HTTP 409) con messaggio "Il paziente ha già un piano di stimolazione."; il piano di P03 resta invariato su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_1.3</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, LD1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, senza piano di stimolazione), P02 (associato al medico M02) e P03 (associato a M01, con piano di stimolazione "Attivo"). Connessione al database attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il medico cerca il paziente P01 per nome o codice fiscale e lo seleziona.</p>
<p>2. Il medico preme "Aggiungi piano stimolazione".</p>
<p>3. Il medico non seleziona alcun livello di difficoltà.</p>
<p>4. Nel campo "Numero di esercizi per sessione" inserisce 10 e preme "Conferma".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di confermare."; campo livello evidenziato in rosso con messaggio "Inserisci il livello di difficoltà." (passo 8.e1); nessun piano creato su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_1.4</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, LD2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, senza piano di stimolazione), P02 (associato al medico M02) e P03 (associato a M01, con piano di stimolazione "Attivo"). Connessione al database attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">1. Viene inviata direttamente la richiesta POST /api/doctor/patients/P01/stimulation-plan con livelloDifficolta = 2.5 e numeroEsercizi = 10 (nella GUI il livello si sceglie solo tra i valori 1–5).</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Richiesta rifiutata (HTTP 400) con messaggio "Compila correttamente tutti i parametri obbligatori prima di confermare." e, per il livello, "Il livello di difficoltà deve essere un numero intero." (passo 8.e1); nessun piano creato su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_1.5</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, LD3</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, senza piano di stimolazione), P02 (associato al medico M02) e P03 (associato a M01, con piano di stimolazione "Attivo"). Connessione al database attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">1. Viene inviata direttamente la richiesta POST /api/doctor/patients/P01/stimulation-plan con livelloDifficolta = 0 e numeroEsercizi = 10 (nella GUI il livello si sceglie solo tra i valori 1–5).</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Richiesta rifiutata (HTTP 400) con messaggio "Compila correttamente tutti i parametri obbligatori prima di confermare." e, per il livello, "Il livello di difficoltà deve essere compreso tra 1 e 5." (passo 8.e1); nessun piano creato su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_1.6</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, LD4</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, senza piano di stimolazione), P02 (associato al medico M02) e P03 (associato a M01, con piano di stimolazione "Attivo"). Connessione al database attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">1. Viene inviata direttamente la richiesta POST /api/doctor/patients/P01/stimulation-plan con livelloDifficolta = 6 e numeroEsercizi = 10 (nella GUI il livello si sceglie solo tra i valori 1–5).</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Richiesta rifiutata (HTTP 400) con messaggio "Compila correttamente tutti i parametri obbligatori prima di confermare." e, per il livello, "Il livello di difficoltà deve essere compreso tra 1 e 5." (passo 8.e1); nessun piano creato su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_1.7</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, LD5, NE1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, senza piano di stimolazione), P02 (associato al medico M02) e P03 (associato a M01, con piano di stimolazione "Attivo"). Connessione al database attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il medico cerca il paziente P01 per nome o codice fiscale e lo seleziona.</p>
<p>2. Il medico preme "Aggiungi piano stimolazione".</p>
<p>3. Il medico seleziona il livello di difficoltà 3 (Intermedio).</p>
<p>4. Il medico lascia vuoto il campo "Numero di esercizi per sessione" e preme "Conferma".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di confermare."; campo esercizi evidenziato in rosso con messaggio "Inserisci il numero di esercizi." (passo 8.e1); nessun piano creato su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_1.8</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, LD5, NE2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, senza piano di stimolazione), P02 (associato al medico M02) e P03 (associato a M01, con piano di stimolazione "Attivo"). Connessione al database attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il medico cerca il paziente P01 per nome o codice fiscale e lo seleziona.</p>
<p>2. Il medico preme "Aggiungi piano stimolazione".</p>
<p>3. Il medico seleziona il livello di difficoltà 3 (Intermedio).</p>
<p>4. Nel campo "Numero di esercizi per sessione" inserisce 7.5 e preme "Conferma".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di confermare."; campo esercizi evidenziato in rosso con messaggio "Il numero di esercizi deve essere un numero intero." (passo 8.e1); nessun piano creato su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_1.9</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, LD5, NE3</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, senza piano di stimolazione), P02 (associato al medico M02) e P03 (associato a M01, con piano di stimolazione "Attivo"). Connessione al database attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il medico cerca il paziente P01 per nome o codice fiscale e lo seleziona.</p>
<p>2. Il medico preme "Aggiungi piano stimolazione".</p>
<p>3. Il medico seleziona il livello di difficoltà 3 (Intermedio).</p>
<p>4. Nel campo "Numero di esercizi per sessione" inserisce 4 e preme "Conferma".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di confermare."; campo esercizi evidenziato in rosso con messaggio "Il numero di esercizi deve essere compreso tra 5 e 20." (passo 8.e1); nessun piano creato su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_1.10</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, LD5, NE4</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, senza piano di stimolazione), P02 (associato al medico M02) e P03 (associato a M01, con piano di stimolazione "Attivo"). Connessione al database attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il medico cerca il paziente P01 per nome o codice fiscale e lo seleziona.</p>
<p>2. Il medico preme "Aggiungi piano stimolazione".</p>
<p>3. Il medico seleziona il livello di difficoltà 3 (Intermedio).</p>
<p>4. Nel campo "Numero di esercizi per sessione" inserisce 21 e preme "Conferma".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di confermare."; campo esercizi evidenziato in rosso con messaggio "Il numero di esercizi deve essere compreso tra 5 e 20." (passo 8.e1); nessun piano creato su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_1.11</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, LD5, NE5, CS1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, senza piano di stimolazione), P02 (associato al medico M02) e P03 (associato a M01, con piano di stimolazione "Attivo"). Connessione al database attiva. Durante il salvataggio la connessione di rete si interrompe.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il medico cerca il paziente P01 per nome o codice fiscale e lo seleziona.</p>
<p>2. Il medico preme "Aggiungi piano stimolazione".</p>
<p>3. Il medico seleziona il livello di difficoltà 3 (Intermedio).</p>
<p>4. Nel campo "Numero di esercizi per sessione" inserisce 10 e preme "Conferma".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Messaggio "Errore di connessione durante il salvataggio. I valori inseriti sono stati conservati: riprova o annulla." (passo 9.e1); il livello 3 e il valore 10 restano nel modulo; nessun piano creato su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_1.12</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, LD5, NE5, CS2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, senza piano di stimolazione), P02 (associato al medico M02) e P03 (associato a M01, con piano di stimolazione "Attivo"). Connessione al database attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il medico cerca il paziente P01 per nome o codice fiscale e lo seleziona.</p>
<p>2. Il medico preme "Aggiungi piano stimolazione".</p>
<p>3. Il medico seleziona il livello di difficoltà 3 (Intermedio).</p>
<p>4. Nel campo "Numero di esercizi per sessione" inserisce 10 e preme "Conferma".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Piano salvato su MongoDB nello stato "Attivo" con livello 3, 10 esercizi e data di creazione, associato a P01; messaggio "Piano di stimolazione creato con successo nello stato “Attivo”. Al successivo accesso il paziente troverà la sessione prescritta nella propria area." (passo 9).</td>
</tr>
</tbody>
</table>

### 2.2.2 TC_MD_4: Revisione del piano di stimolazione cognitiva

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_4.1</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, piano "Attivo" con livello 2 e 8 esercizi), P02 (associato a M01, senza piano), P03 (associato a M01, piano "Sospeso") e P04 (associato al medico M02, piano "Attivo"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">1. Viene inviata direttamente la richiesta PUT /api/doctor/patients/P04/stimulation-plan con livelloDifficolta = 3 e numeroEsercizi = 10.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Richiesta rifiutata (HTTP 403) con messaggio "Accesso negato: il paziente non è associato al tuo profilo." (RNF_FUN_3); il piano di P04 resta invariato su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_4.2</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, ST1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, piano "Attivo" con livello 2 e 8 esercizi), P02 (associato a M01, senza piano), P03 (associato a M01, piano "Sospeso") e P04 (associato al medico M02, piano "Attivo"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Medico seleziona il paziente P02 dall'elenco.</p>
<p>2. Viene inviata direttamente la richiesta PUT /api/doctor/patients/P02/stimulation-plan con livelloDifficolta = 3 e numeroEsercizi = 10.</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">La scheda di P02 mostra "Nessun piano di stimolazione attivo o sospeso" e non permette di arrivare a "Modifica piano di stimolazione"; una richiesta diretta è rifiutata (HTTP 404) con messaggio "Il paziente non ha ancora un piano di stimolazione."; nessun piano creato o modificato su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_4.3</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, ST2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, piano "Attivo" con livello 2 e 8 esercizi), P02 (associato a M01, senza piano), P03 (associato a M01, piano "Sospeso") e P04 (associato al medico M02, piano "Attivo"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Medico seleziona il paziente P03 dall'elenco.</p>
<p>2. Il Medico preme "Visualizza andamento paziente".</p>
<p>3. Viene inviata direttamente la richiesta PUT /api/doctor/patients/P03/stimulation-plan con livelloDifficolta = 3 e numeroEsercizi = 10.</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Nella schermata dell'andamento di P03 il pulsante "Modifica piano di stimolazione" non è disponibile, è mostrato "Riattiva piano" e compare l'avviso "Il piano di stimolazione di questo paziente è attualmente sospeso. La modifica dei parametri non è consentita finché il piano non viene riattivato. Puoi comunque consultare lo storico delle sessioni svolte." (flusso 4.a1); una richiesta diretta è rifiutata (HTTP 409) con messaggio "Il piano di stimolazione è sospeso: riattivalo prima di modificarne i parametri."; il piano resta "Sospeso" e invariato su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_4.4</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, ST3, US1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, piano "Attivo" con livello 2 e 8 esercizi), P02 (associato a M01, senza piano), P03 (associato a M01, piano "Sospeso") e P04 (associato al medico M02, piano "Attivo"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Medico seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Medico preme "Visualizza andamento paziente".</p>
<p>3. Il Medico preme "Modifica piano di stimolazione".</p>
<p>4. Il Medico seleziona il livello 3 e inserisce 10 esercizi.</p>
<p>5. Il Medico preme "Esci senza salvare".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Le modifiche sono scartate e il Medico torna alla scheda del paziente P01, che mostra ancora livello 2 e 8 esercizi; il piano resta invariato su MongoDB (9.a1–9.a2).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_4.5</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, ST3, US2, LD1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, piano "Attivo" con livello 2 e 8 esercizi), P02 (associato a M01, senza piano), P03 (associato a M01, piano "Sospeso") e P04 (associato al medico M02, piano "Attivo"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Medico seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Medico preme "Visualizza andamento paziente".</p>
<p>3. Il Medico preme "Modifica piano di stimolazione".</p>
<p>4. Viene inviata direttamente la richiesta PUT /api/doctor/patients/P01/stimulation-plan con numeroEsercizi = 10 e senza livelloDifficolta (nella GUI il livello si sceglie solo con i pulsanti da 1 a 5).</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Richiesta rifiutata (HTTP 400) con messaggio "Compila correttamente tutti i parametri obbligatori prima di confermare." e, per il livello, "Inserisci il livello di difficoltà."; il piano resta invariato su MongoDB (passo 10.e1).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_4.6</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, ST3, US2, LD2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, piano "Attivo" con livello 2 e 8 esercizi), P02 (associato a M01, senza piano), P03 (associato a M01, piano "Sospeso") e P04 (associato al medico M02, piano "Attivo"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Medico seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Medico preme "Visualizza andamento paziente".</p>
<p>3. Il Medico preme "Modifica piano di stimolazione".</p>
<p>4. Viene inviata direttamente la richiesta PUT /api/doctor/patients/P01/stimulation-plan con livelloDifficolta = 2.5 e numeroEsercizi = 10 (nella GUI il livello si sceglie solo con i pulsanti da 1 a 5).</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Richiesta rifiutata (HTTP 400) con messaggio "Compila correttamente tutti i parametri obbligatori prima di confermare." e, per il livello, "Il livello di difficoltà deve essere un numero intero."; il piano resta invariato su MongoDB (passo 10.e1).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_4.7</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, ST3, US2, LD3</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, piano "Attivo" con livello 2 e 8 esercizi), P02 (associato a M01, senza piano), P03 (associato a M01, piano "Sospeso") e P04 (associato al medico M02, piano "Attivo"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Medico seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Medico preme "Visualizza andamento paziente".</p>
<p>3. Il Medico preme "Modifica piano di stimolazione".</p>
<p>4. Viene inviata direttamente la richiesta PUT /api/doctor/patients/P01/stimulation-plan con livelloDifficolta = 0 e numeroEsercizi = 10 (nella GUI il livello si sceglie solo con i pulsanti da 1 a 5).</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Richiesta rifiutata (HTTP 400) con messaggio "Compila correttamente tutti i parametri obbligatori prima di confermare." e, per il livello, "Il livello di difficoltà deve essere compreso tra 1 e 5."; il piano resta invariato su MongoDB (passo 10.e1).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_4.8</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, ST3, US2, LD4</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, piano "Attivo" con livello 2 e 8 esercizi), P02 (associato a M01, senza piano), P03 (associato a M01, piano "Sospeso") e P04 (associato al medico M02, piano "Attivo"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Medico seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Medico preme "Visualizza andamento paziente".</p>
<p>3. Il Medico preme "Modifica piano di stimolazione".</p>
<p>4. Viene inviata direttamente la richiesta PUT /api/doctor/patients/P01/stimulation-plan con livelloDifficolta = 6 e numeroEsercizi = 10 (nella GUI il livello si sceglie solo con i pulsanti da 1 a 5).</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Richiesta rifiutata (HTTP 400) con messaggio "Compila correttamente tutti i parametri obbligatori prima di confermare." e, per il livello, "Il livello di difficoltà deve essere compreso tra 1 e 5."; il piano resta invariato su MongoDB (passo 10.e1).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_4.9</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, ST3, US2, LD5, NE1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, piano "Attivo" con livello 2 e 8 esercizi), P02 (associato a M01, senza piano), P03 (associato a M01, piano "Sospeso") e P04 (associato al medico M02, piano "Attivo"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Medico seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Medico preme "Visualizza andamento paziente".</p>
<p>3. Il Medico preme "Modifica piano di stimolazione".</p>
<p>4. Il Medico seleziona il livello 3 e inserisce lascia vuoto il numero di esercizi.</p>
<p>5. Il Medico preme "Salva".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di salvare."; campo esercizi evidenziato in rosso con messaggio "Inserisci il numero di esercizi."; il piano resta invariato su MongoDB (passo 10.e1).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_4.10</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, ST3, US2, LD5, NE2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, piano "Attivo" con livello 2 e 8 esercizi), P02 (associato a M01, senza piano), P03 (associato a M01, piano "Sospeso") e P04 (associato al medico M02, piano "Attivo"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Medico seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Medico preme "Visualizza andamento paziente".</p>
<p>3. Il Medico preme "Modifica piano di stimolazione".</p>
<p>4. Il Medico seleziona il livello 3 e inserisce 7.5 come numero di esercizi.</p>
<p>5. Il Medico preme "Salva".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di salvare."; campo esercizi evidenziato in rosso con messaggio "Il numero di esercizi deve essere un numero intero."; il piano resta invariato su MongoDB (passo 10.e1).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_4.11</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, ST3, US2, LD5, NE3</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, piano "Attivo" con livello 2 e 8 esercizi), P02 (associato a M01, senza piano), P03 (associato a M01, piano "Sospeso") e P04 (associato al medico M02, piano "Attivo"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Medico seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Medico preme "Visualizza andamento paziente".</p>
<p>3. Il Medico preme "Modifica piano di stimolazione".</p>
<p>4. Il Medico seleziona il livello 3 e inserisce 4 come numero di esercizi.</p>
<p>5. Il Medico preme "Salva".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di salvare."; campo esercizi evidenziato in rosso con messaggio "Il numero di esercizi deve essere compreso tra 5 e 20."; il piano resta invariato su MongoDB (passo 10.e1).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_4.12</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, ST3, US2, LD5, NE4</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, piano "Attivo" con livello 2 e 8 esercizi), P02 (associato a M01, senza piano), P03 (associato a M01, piano "Sospeso") e P04 (associato al medico M02, piano "Attivo"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Medico seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Medico preme "Visualizza andamento paziente".</p>
<p>3. Il Medico preme "Modifica piano di stimolazione".</p>
<p>4. Il Medico seleziona il livello 3 e inserisce 21 come numero di esercizi.</p>
<p>5. Il Medico preme "Salva".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Piano non salvato; avviso "Compila correttamente tutti i parametri obbligatori prima di salvare."; campo esercizi evidenziato in rosso con messaggio "Il numero di esercizi deve essere compreso tra 5 e 20."; il piano resta invariato su MongoDB (passo 10.e1).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_4.13</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, ST3, US2, LD5, NE5, CS1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, piano "Attivo" con livello 2 e 8 esercizi), P02 (associato a M01, senza piano), P03 (associato a M01, piano "Sospeso") e P04 (associato al medico M02, piano "Attivo"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Medico seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Medico preme "Visualizza andamento paziente".</p>
<p>3. Il Medico preme "Modifica piano di stimolazione".</p>
<p>4. Il Medico seleziona il livello 3 e inserisce 10 come numero di esercizi.</p>
<p>5. La connessione di rete si interrompe.</p>
<p>6. Il Medico preme "Salva".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Messaggio "Errore di connessione: salvataggio fallito, piano invariato."; i valori 3 e 10 restano nel modulo; il piano precedente resta in vigore, invariato su MongoDB (passo 10.e3).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_MD_4.14</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, ST3, US2, LD5, NE5, CS2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il medico M01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a M01, piano "Attivo" con livello 2 e 8 esercizi), P02 (associato a M01, senza piano), P03 (associato a M01, piano "Sospeso") e P04 (associato al medico M02, piano "Attivo"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Medico seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Medico preme "Visualizza andamento paziente".</p>
<p>3. Il Medico preme "Modifica piano di stimolazione".</p>
<p>4. Il Medico seleziona il livello 3 e inserisce 10 come numero di esercizi.</p>
<p>5. Il Medico preme "Salva".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Piano salvato su MongoDB con livello 3, 10 esercizi e data di ultima revisione, ancora nello stato "Attivo"; compare la finestra "Piano aggiornato correttamente" e il testo "Nuovo livello: 3 (Intermedio) · Esercizi per sessione: 10 · Ultima revisione: gg/mm/aaaa. Il paziente svolgerà le prossime sessioni con il piano aggiornato."; premendo "OK" il Medico torna alla scheda del paziente (passo 10).</td>
</tr>
</tbody>
</table>

### **2.2.3 TC_PZ_1: Svolgimento della sessione di stimolazione cognitiva e aiuto progressivo**

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_1.1</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>PS1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P02 è autenticato e si trova nella propria area personale. Sono registrati i pazienti P01 (piano di stimolazione "Attivo", nessuna sessione svolta oggi), P02 (nessun piano di stimolazione) e P03 (piano di stimolazione "Sospeso"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente osserva la sezione della sessione nella propria area personale.</p>
<p>2. Viene inviata direttamente la richiesta POST /api/patient/sessions (nella GUI il pulsante "Inizia sessione" non è presente).</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Nell'area personale compare "Nessun piano di stimolazione" con il testo "Il medico non ha ancora assegnato un piano di stimolazione." e non c'è il pulsante "Inizia sessione"; una richiesta diretta di avvio è rifiutata (HTTP 404) con messaggio "Non hai ancora un piano di stimolazione assegnato."; nessuna sessione creata su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_1.2</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>PS2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P03 è autenticato e si trova nella propria area personale. Sono registrati i pazienti P01 (piano di stimolazione "Attivo", nessuna sessione svolta oggi), P02 (nessun piano di stimolazione) e P03 (piano di stimolazione "Sospeso"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente osserva la sezione della sessione nella propria area personale.</p>
<p>2. Viene inviata direttamente la richiesta POST /api/patient/sessions (nella GUI il pulsante "Inizia sessione" non è presente).</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Nell'area personale compare "Piano sospeso" con il testo "Il tuo piano è sospeso. Contatta il medico per informazioni." e non c'è il pulsante "Inizia sessione"; una richiesta diretta di avvio è rifiutata (HTTP 409) con messaggio "Il tuo piano di stimolazione è al momento sospeso."; nessuna sessione creata su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_1.3</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>PS3, SG1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P01 è autenticato e si trova nella propria area personale. Sono registrati i pazienti P01 (piano di stimolazione "Attivo", nessuna sessione svolta oggi), P02 (nessun piano di stimolazione) e P03 (piano di stimolazione "Sospeso"). P01 ha già completato la sessione di oggi. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente osserva la sezione della sessione nella propria area personale.</p>
<p>2. Viene inviata direttamente la richiesta POST /api/patient/sessions.</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Nell'area personale compare "Hai già completato la sessione di oggi" con il testo "Ottimo lavoro! I tuoi risultati sono stati salvati."; una richiesta diretta di avvio è rifiutata (HTTP 409) con messaggio "Hai già completato la sessione di oggi."; nessuna nuova sessione creata.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_1.4</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>PS3, SG2, RS1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P01 è autenticato e si trova nella propria area personale. Sono registrati i pazienti P01 (piano di stimolazione "Attivo", nessuna sessione svolta oggi), P02 (nessun piano di stimolazione) e P03 (piano di stimolazione "Sospeso"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente preme "Inizia sessione".</p>
<p>2. Il Sistema presenta il primo esercizio (per gli esercizi di memoria, prima mostra gli elementi da memorizzare).</p>
<p>3. Il Paziente non seleziona alcuna opzione e prova a premere "Conferma".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il pulsante "Conferma" resta disabilitato finché non viene selezionata un'opzione; nessuna risposta salvata su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_1.5</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>PS3, SG2, RS2, AU1, US2, CN2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P01 è autenticato e si trova nella propria area personale. Sono registrati i pazienti P01 (piano di stimolazione "Attivo", nessuna sessione svolta oggi), P02 (nessun piano di stimolazione) e P03 (piano di stimolazione "Sospeso"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente preme "Inizia sessione".</p>
<p>2. Il Sistema presenta il primo esercizio (per gli esercizi di memoria, prima mostra gli elementi da memorizzare).</p>
<p>3. Il Paziente seleziona un'opzione errata e preme "Conferma".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Risposta salvata come confermata ed errata; compare "Suggerimento (Aiuto 1 di 2):" seguito da un testo che inizia con una frase del catalogo empatico (es. "Nessun problema!", "Ci sei quasi!"); il titolo indica "Secondo tentativo"; nessun suono di allarme né messaggio punitivo (RF_PZ_6, RNF_USA_1); l'esercizio resta lo stesso.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_1.6</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>PS3, SG2, RS2, AU2, US2, CN2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P01 è autenticato e si trova nella propria area personale. Sono registrati i pazienti P01 (piano di stimolazione "Attivo", nessuna sessione svolta oggi), P02 (nessun piano di stimolazione) e P03 (piano di stimolazione "Sospeso"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente preme "Inizia sessione".</p>
<p>2. Il Sistema presenta il primo esercizio (per gli esercizi di memoria, prima mostra gli elementi da memorizzare).</p>
<p>3. Il Paziente seleziona un'opzione errata e preme "Conferma".</p>
<p>4. Dopo l'aiuto 1 seleziona di nuovo un'opzione errata e preme "Conferma".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Risposta salvata come confermata ed errata; compare anche "Suggerimento (Aiuto 2 di 2):" con il secondo aiuto; il titolo indica "Terzo tentativo"; nessun suono di allarme né messaggio punitivo (RF_PZ_6, RNF_USA_1); l'esercizio resta lo stesso.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_1.7</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>PS3, SG2, RS2, AU3, US2, CN2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P01 è autenticato e si trova nella propria area personale. Sono registrati i pazienti P01 (piano di stimolazione "Attivo", nessuna sessione svolta oggi), P02 (nessun piano di stimolazione) e P03 (piano di stimolazione "Sospeso"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente preme "Inizia sessione".</p>
<p>2. Il Sistema presenta il primo esercizio (per gli esercizi di memoria, prima mostra gli elementi da memorizzare).</p>
<p>3. Il Paziente seleziona un'opzione errata e preme "Conferma".</p>
<p>4. Dopo l'aiuto 1 seleziona di nuovo un'opzione errata e preme "Conferma".</p>
<p>5. Dopo l'aiuto 2 seleziona ancora un'opzione errata e preme "Conferma".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Risposta salvata; aiuti esauriti: compare un messaggio empatico del catalogo (es. "Va bene così, passiamo alla prossima.") e viene presentato l'esercizio successivo (passo 6 di UC_PZ_1, RF_PZ_6).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_1.8</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>PS3, SG2, RS3, US1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P01 è autenticato e si trova nella propria area personale. Sono registrati i pazienti P01 (piano di stimolazione "Attivo", nessuna sessione svolta oggi), P02 (nessun piano di stimolazione) e P03 (piano di stimolazione "Sospeso"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente preme "Inizia sessione".</p>
<p>2. Il Sistema presenta il primo esercizio (per gli esercizi di memoria, prima mostra gli elementi da memorizzare).</p>
<p>3. Il Paziente seleziona l'opzione corretta e preme "Conferma".</p>
<p>4. Nell'esercizio successivo preme "Esci".</p>
<p>5. Nella finestra di dialogo preme "Conferma uscita".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Compare la finestra "Vuoi uscire dalla sessione?" con il testo "Le risposte confermate restano salvate, ma la sessione termina qui." e i pulsanti "Annulla" e "Conferma uscita"; dopo la conferma le risposte già confermate restano salvate, la sessione è registrata come interrotta (non completata) e il Paziente torna alla propria area personale; non è prevista la ripresa dal punto di interruzione (5.a4 di UC_PZ_1).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_1.9</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>PS3, SG2, RS3, US2, CN1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P01 è autenticato e si trova nella propria area personale. Sono registrati i pazienti P01 (piano di stimolazione "Attivo", nessuna sessione svolta oggi), P02 (nessun piano di stimolazione) e P03 (piano di stimolazione "Sospeso"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente preme "Inizia sessione".</p>
<p>2. Il Sistema presenta il primo esercizio (per gli esercizi di memoria, prima mostra gli elementi da memorizzare).</p>
<p>3. Il Paziente seleziona l'opzione corretta e preme "Conferma".</p>
<p>4. Nell'esercizio successivo la connessione di rete si interrompe mentre il Paziente preme "Conferma".</p>
<p>5. La connessione viene ripristinata.</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Messaggio "Connessione interrotta, risposte confermate salvate"; al ripristino messaggio "Connessione ristabilita: riprendi dall'esercizio corrente"; il 100% delle risposte confermate prima dell'interruzione risulta salvato su MongoDB; la risposta rimasta in sospeso viene inviata di nuovo (anche con il pulsante "Riprova") e la sessione prosegue dal primo esercizio non confermato (E1.1–E1.2 di UC_PZ_1, RNF_AFF_1).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_1.10</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>PS3, SG2, RS3, US2, CN2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P01 è autenticato e si trova nella propria area personale. Sono registrati i pazienti P01 (piano di stimolazione "Attivo", nessuna sessione svolta oggi), P02 (nessun piano di stimolazione) e P03 (piano di stimolazione "Sospeso"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente preme "Inizia sessione".</p>
<p>2. Il Sistema presenta il primo esercizio (per gli esercizi di memoria, prima mostra gli elementi da memorizzare).</p>
<p>3. Per ogni esercizio il Paziente seleziona l'opzione corretta e preme "Conferma".</p>
<p>4. Terminati gli esercizi, il Paziente preme "Concludi sessione".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Dopo ogni risposta corretta compare un messaggio del catalogo (es. "Ottimo lavoro!", "Molto bene!", "Esatto!") e viene presentato l'esercizio successivo; alla fine compare "Sessione completata correttamente" con "I tuoi risultati sono stati salvati nello storico." e il punteggio ottenuto; su MongoDB la sessione è in stato COMPLETATA con risultati e punteggio cifrati con AES-256 (RNF_FUN_4) e lo storico dell'andamento è aggiornato (passo 8).</td>
</tr>
</tbody>
</table>

## **2.3 Gestione Questionari**

### 2.3.1 TC_TT_8: Compilazione e invio del questionario informativo da parte del tutore

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_TT_8.1</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AU2, SQ3, CN2, CO3, CF2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: left;">Il tutore T01 è autenticato e si trova nella sezione <em>"I miei pazienti"</em>. Sono registrati i pazienti P01 (associato a T01, con questionario informativo Q01 nello stato "DA_COMPLETARE" inviato dal medico M01), P02 (associato a T01, senza alcun questionario informativo inviato), P03 (associato sia a T01 sia a T02, con questionario informativo Q03 già completato da T02 nello stato "COMPLETATO") e P04 (non associato a T01, con questionario Q04 nello stato "DA_COMPLETARE"). Il modulo Q01 contiene 4 campi obbligatori (<em>Data della diagnosi</em>, <em>Diagnosi principale</em>, <em>Terapie farmacologiche in corso</em>, <em>Allergie note</em>) e 1 campo facoltativo (<em>Note aggiuntive del tutore</em>). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><ol type="1">
<li><p>Il Tutore individua il paziente P01 nella tabella <em>"I miei pazienti"</em>, preme <em>"Apri scheda"</em>, poi <em>"Apri questionari"</em> e infine <em>"Compila Questionario Medico"</em>.</p></li>
<li><p>Il Sistema apre il modulo del questionario informativo Q01.</p></li>
<li><p>Il Tutore compila tutti i campi obbligatori e il campo facoltativo con i valori: <em>Data della diagnosi</em> = "12/03/2022", <em>Diagnosi principale</em> = "Malattia di Alzheimer, fase lieve", <em>Terapie farmacologiche in corso</em> = "Donepezil 10 mg, una volta al giorno", <em>Allergie note</em> = "Nessuna", <em>Note aggiuntive del tutore</em> = "Difficoltà nelle ore serali".</p></li>
<li><p>Il Tutore preme <em>"Conferma e Invia"</em>.</p></li>
</ol></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Risposte salvate e cifrate con AES-256 (RNF_FUN_4) nel campo risposte su MongoDB, stato aggiornato a "COMPLETATO" (immodificabile) con dataCompletamento, messaggio "Questionario completato il gg/mm/aaaa. Le risposte non sono più modificabili." con i campi in sola lettura (UI_TT_1) e risposte consultabili dal medico (RF_MD_8).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_TT_8.2</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AU2, SQ3, CN2, CO3, CF1 [SINGLE]</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: left;">Il tutore T01 è autenticato e si trova nella sezione <em>"I miei pazienti"</em>. Sono registrati i pazienti P01 (associato a T01, con questionario Q01 nello stato "DA_COMPLETARE"), P02 (associato a T01, senza questionario), P03 (associato a T01 e T02, con questionario Q03 nello stato "COMPLETATO") e P04 (non associato a T01, con questionario Q04 nello stato "DA_COMPLETARE"). Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><ol type="1">
<li><p>Il Tutore individua il paziente P01 nella tabella <em>"I miei pazienti"</em>, preme <em>"Apri scheda"</em>, poi <em>"Apri questionari"</em> e infine <em>"Compila Questionario Medico"</em>.</p></li>
<li><p>2. Il Sistema apre il modulo del questionario informativo Q01.</p></li>
<li><p>Il Tutore compila tutti i campi obbligatori con i valori: <em>Data della diagnosi</em> = "12/03/2022", <em>Diagnosi principale</em> = "Malattia di Alzheimer, fase lieve", <em>Terapie farmacologiche in corso</em> = "Donepezil 10 mg, una volta al giorno", <em>Allergie note</em> = "Nessuna", lasciando vuoto ("") il campo facoltativo <em>Note aggiuntive del tutore</em>.</p></li>
<li><p>Il Tutore preme <em>"Conferma e Invia"</em>.</p></li>
</ol></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Questionario validato, cifrato con AES-256 e salvato con stato = "COMPLETATO" anche in assenza del campo opzionale; messaggio di conferma mostrato al tutore.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_TT_8.3</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AU1 [ERROR]</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: left;">Il tutore T01 è autenticato e si trova nella sezione <em>"I miei pazienti"</em>. Il paziente P04 non è associato a T01 e dispone di un questionario informativo Q04 nello stato "DA_COMPLETARE". Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><ol type="1">
<li><p>Viene aperta direttamente la pagina del questionario Q04 relativo a P04 oppure inviata direttamente una richiesta di sottomissione per Q04 con gli stessi input validi di TC_TT_8.1 (nella pagina <em>"I miei pazienti"</em> sono elencati solo i pazienti associati a T01).</p></li>
</ol></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Richiesta rifiutata (HTTP 403) con messaggio "Accesso negato: il questionario non è tra quelli a te destinati." (RNF_FUN_3); aprendo il paziente P04 la pagina mostra "Accesso negato: il paziente non è associato al tuo profilo."; nessuna lettura o scrittura su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_TT_8.4</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>SQ1 [ERROR]</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: left;">Il tutore T01 è autenticato e si trova nella sezione <em>"I miei pazienti"</em>. Il paziente P02 è associato a T01, ma il medico non ha inviato alcun questionario informativo per P02. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><ol type="1">
<li><p>Il Tutore individua il paziente P02 nella tabella <em>"I miei pazienti"</em>.</p></li>
<li><p>Il Tutore preme <em>"Apri scheda"</em> sulla riga del paziente P02, poi <em>"Apri questionari"</em>, e verifica le azioni disponibili nella pagina <em>"Questionari"</em>.</p></li>
</ol></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: left;">Pulsante "Compila Questionario Medico" non presente nella pagina <em>"Questionari"</em> del paziente P02 (UI_TT_1); nessuna operazione eseguita su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_TT_8.5</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>SQ2 [ERROR]</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: left;">Il tutore T01 è autenticato e ha aperto il modulo del questionario informativo Q03 del paziente P03 (associato sia a T01 sia a T02). Prima che T01 confermi l'invio, il tutore T02 completa e invia Q03, portandone lo stato su MongoDB a "COMPLETATO". Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><ol type="1">
<li><p>Il Tutore T01 compila il modulo Q03 con gli stessi input validi di TC_TT_8.1.</p></li>
<li><p>Il Tutore T01 preme <em>"Conferma e Invia"</em>.</p></li>
</ol></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Invio bloccato (UC_TT_1 passo 6.a2) con messaggio "Il questionario è già stato completato"; modulo impostato in sola lettura e risposte precedenti invariate su MongoDB.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_TT_8.6</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>CN1 [ERROR]</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: left;">Il tutore T01 è autenticato e si trova nella sezione <em>"I miei pazienti"</em>. Il paziente P01 è associato a T01 e ha il questionario informativo Q01 nello stato "DA_COMPLETARE". Connessione attiva all'apertura del modulo.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><ol type="1">
<li><p>Il Tutore individua il paziente P01, preme <em>"Apri scheda"</em>, poi <em>"Apri questionari"</em> e infine <em>"Compila Questionario Medico"</em>.</p></li>
<li><p>Il Tutore compila il modulo con i valori: <em>Data della diagnosi</em> = "12/03/2022", <em>Diagnosi principale</em> = "Malattia di Alzheimer, fase lieve", <em>Terapie farmacologiche in corso</em> = "Donepezil 10 mg, una volta al giorno", <em>Allergie note</em> = "Nessuna", <em>Note aggiuntive del tutore</em> = "" (il sistema effettua il salvataggio automatico in bozza).</p></li>
<li><p>La connessione di rete si interrompe.</p></li>
<li><p>Il Tutore preme <em>"Conferma e Invia"</em>.</p></li>
<li><p>La connessione di rete viene ripristinata.</p></li>
</ol></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Invio definitivo non riuscito (UC_TT_1 E1.1-E1.2); il sistema segnala la disconnessione, conserva il 100% dell'ultima bozza salvata automaticamente in bozzaRisposte (RNF_AFF_2) e la ripristina al ripristino della connessione mantenendo stato = "DA_COMPLETARE".</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_TT_8.7</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>CO1 [ERROR]</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: left;">Il tutore T01 è autenticato e si trova nella sezione <em>"I miei pazienti"</em>. Il paziente P01 è associato a T01 e ha il questionario informativo Q01 nello stato "DA_COMPLETARE". Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><ol type="1">
<li><p>Il Tutore individua il paziente P01, preme <em>"Apri scheda"</em>, poi <em>"Apri questionari"</em> e infine <em>"Compila Questionario Medico"</em>.</p></li>
<li><p>Il Tutore compila solo il campo <em>Terapie farmacologiche in corso</em> = "Donepezil 10 mg, una volta al giorno", lasciando vuoti i campi obbligatori <em>Data della diagnosi</em> (""), <em>Diagnosi principale</em> ("") e <em>Allergie note</em> (nessuna opzione selezionata) e il campo facoltativo <em>Note aggiuntive del tutore</em> ("").</p></li>
<li><p>Il Tutore preme <em>"Conferma e Invia"</em>.</p></li>
</ol></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Salvataggio definitivo bloccato (UC_TT_1 6.e1-6.e2, UI_TT_1); campi obbligatori vuoti evidenziati in rosso ("Questa risposta è obbligatoria." / "Scegli una risposta.") con il messaggio "Il questionario non è stato inviato: 3 risposte da correggere."; se la richiesta arriva comunque al server, è rifiutata (HTTP 400) con messaggio "Controlla i campi evidenziati."; stato invariato ("DA_COMPLETARE").</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_TT_8.8</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>CO2 [ERROR]</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: left;">Il tutore T01 è autenticato e si trova nella sezione <em>"I miei pazienti"</em>. Il paziente P01 è associato a T01 e ha il questionario informativo Q01 nello stato "DA_COMPLETARE". Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><ol type="1">
<li><p>Il Tutore individua il paziente P01, preme "Apri scheda", poi "Apri questionari" e infine "Compila Questionario Medico".</p></li>
<li><p>Il Tutore inserisce nel campo obbligatorio Data della diagnosi una data non valida ("32/13/2026") e compila regolarmente gli altri campi: Diagnosi principale = "Malattia di Alzheimer, fase lieve", Terapie farmacologiche in corso = "Donepezil 10 mg, una volta al giorno", Allergie note = "Nessuna", Note aggiuntive del tutore = "".</p></li>
<li><p>Il Tutore preme "Conferma e Invia".</p></li>
</ol></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Salvataggio definitivo bloccato (UC_TT_1 passo 6 e 6.e1-6.e2); campo <em>Data della diagnosi</em> evidenziato in rosso con messaggio "Inserisci una data valida (GG/MM/AAAA)." e il messaggio "Il questionario non è stato inviato: 1 risposta da correggere."; stato invariato ("DA_COMPLETARE").</td>
</tr>
</tbody>
</table>

### 2.3.2 TC_PZ_4: Compilazione e invio del questionario alimentare da parte del paziente

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_4.1</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>QA1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P02 è autenticato e si trova nella propria area personale. Il Nutrizionista associato ha inviato il questionario alimentare Q01 al paziente P01 (stato "Da completare") e Q03 al paziente P03 (stato "Completato"); il paziente P02 non ha questionari alimentari. Q01 contiene una domanda obbligatoria a risposta libera, una domanda obbligatoria a scelta multipla e una domanda facoltativa. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente osserva la propria area personale.</p>
<p>2. Viene inviata direttamente la richiesta GET /api/patient/questionnaires.</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Nell'area personale non compare il pulsante "Compila questionario alimentare"; la richiesta GET /api/patient/questionnaires restituisce HTTP 200 con elenco vuoto ({"questionari":[]}); nessun questionario da compilare.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_4.2</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>QA2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P03 è autenticato e si trova nella propria area personale. Il Nutrizionista associato ha inviato il questionario alimentare Q01 al paziente P01 (stato "Da completare") e Q03 al paziente P03 (stato "Completato"); il paziente P02 non ha questionari alimentari. Q01 contiene una domanda obbligatoria a risposta libera, una domanda obbligatoria a scelta multipla e una domanda facoltativa. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente osserva la propria area personale.</p>
<p>2. Viene aperto direttamente l'indirizzo del questionario Q03 (/paziente/questionario-alimentare/Q03).</p>
<p>3. Viene inviata direttamente la richiesta POST /api/patient/questionnaires/Q03/submit con risposte valide.</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Nell'area personale non compare il pulsante "Compila questionario alimentare"; aprendo direttamente il questionario Q03 compare "Questionario completato il gg/mm/aaaa. Le risposte non sono più modificabili." con i campi in sola lettura, il solo pulsante "Torna alla home" e nessun pulsante "Conferma e Invia"; una richiesta diretta di invio è rifiutata (HTTP 409) con messaggio "Il questionario è già stato completato."; le risposte salvate non cambiano.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_4.3</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>QA3, US1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P01 è autenticato e si trova nella propria area personale. Il Nutrizionista associato ha inviato il questionario alimentare Q01 al paziente P01 (stato "Da completare") e Q03 al paziente P03 (stato "Completato"); il paziente P02 non ha questionari alimentari. Q01 contiene una domanda obbligatoria a risposta libera, una domanda obbligatoria a scelta multipla e una domanda facoltativa. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente preme "Compila questionario alimentare".</p>
<p>2. Il Sistema mostra il questionario da compilare.</p>
<p>3. Il Paziente risponde solo alla prima domanda.</p>
<p>4. Il Paziente preme "Chiudi".</p>
<p>5. Nella finestra di dialogo preme "Conferma uscita".</p>
<p>6. Il Paziente preme di nuovo "Compila questionario alimentare".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Compare la finestra "Conferma uscita" con il testo "Vuoi uscire dal questionario? Salviamo le tue risposte come bozza: potrai continuare quando vuoi." e i pulsanti "Annulla" e "Conferma uscita"; dopo la conferma il Paziente torna alla propria area personale, dove il pulsante "Compila questionario alimentare" è ancora presente; su MongoDB il questionario resta "Da completare" con la bozza delle risposte salvata e cifrata con AES-256; riaprendo il questionario la risposta inserita è ripristinata (4.a4, RNF_AFF_2).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_4.4</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>QA3, US2, CN1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P01 è autenticato e si trova nella propria area personale. Il Nutrizionista associato ha inviato il questionario alimentare Q01 al paziente P01 (stato "Da completare") e Q03 al paziente P03 (stato "Completato"); il paziente P02 non ha questionari alimentari. Q01 contiene una domanda obbligatoria a risposta libera, una domanda obbligatoria a scelta multipla e una domanda facoltativa. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente preme "Compila questionario alimentare".</p>
<p>2. Il Sistema mostra il questionario da compilare.</p>
<p>3. La connessione di rete si interrompe.</p>
<p>4. Il Paziente risponde a tutte le domande obbligatorie e preme "Conferma e Invia".</p>
<p>5. La connessione viene ripristinata.</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Durante l'interruzione compare l'avviso "Sei offline. Le risposte restano in questa pagina ma non sono salvate: appena torna la connessione le salviamo come bozza."; premendo "Conferma e Invia" compare "Servizio non raggiungibile: le risposte restano qui, controlla la connessione e riprova." e il questionario non risulta inviato (resta "Da completare"); al ripristino l'avviso scompare, compare "Bozza salvata alle hh:mm." e la bozza cifrata contiene il 100% delle risposte inserite; il Paziente può continuare e inviare il questionario (E1.1–E1.2, RNF_AFF_2).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_4.5</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>QA3, US2, CN2, RQ1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P01 è autenticato e si trova nella propria area personale. Il Nutrizionista associato ha inviato il questionario alimentare Q01 al paziente P01 (stato "Da completare") e Q03 al paziente P03 (stato "Completato"); il paziente P02 non ha questionari alimentari. Q01 contiene una domanda obbligatoria a risposta libera, una domanda obbligatoria a scelta multipla e una domanda facoltativa. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente preme "Compila questionario alimentare".</p>
<p>2. Il Sistema mostra il questionario da compilare.</p>
<p>3. Il Paziente risponde solo alla domanda facoltativa, lasciando vuote le due domande obbligatorie.</p>
<p>4. Il Paziente preme "Conferma e Invia".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Salvataggio definitivo interrotto: compare "Il questionario non è stato inviato: 2 risposte da correggere."; sotto la domanda a risposta libera compare in rosso "Questa risposta è obbligatoria." (campo con bordo rosso) e sotto quella a scelta multipla "Scegli una risposta."; il cursore si sposta sul primo campo da correggere; il questionario resta "Da completare" (5.e1–5.e2).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_4.6</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>QA3, US2, CN2, RQ2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P01 è autenticato e si trova nella propria area personale. Il Nutrizionista associato ha inviato il questionario alimentare Q01 al paziente P01 (stato "Da completare") e Q03 al paziente P03 (stato "Completato"); il paziente P02 non ha questionari alimentari. Q01 contiene una domanda obbligatoria a risposta libera, una domanda obbligatoria a scelta multipla e una domanda facoltativa. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente preme "Compila questionario alimentare".</p>
<p>2. Il Sistema mostra il questionario da compilare.</p>
<p>3. Viene inviata direttamente la richiesta POST /api/patient/questionnaires/Q01/submit con, per la domanda a scelta multipla, un testo che non è tra le opzioni (nella GUI non è selezionabile).</p>
<p>4. Viene inviata la stessa richiesta con una risposta libera di 2001 caratteri (nella GUI il campo accetta al massimo 2000 caratteri).</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">L'invio è rifiutato (HTTP 400) con messaggio "Controlla i campi evidenziati." e, per la domanda a scelta multipla, "Scegli una delle opzioni indicate."; con una risposta di 2001 caratteri l'invio è rifiutato (HTTP 400) con "Scrivi al massimo 2000 caratteri."; il questionario resta "Da completare" (5.e1–5.e2).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_PZ_4.7</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>QA3, US2, CN2, RQ3</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il paziente P01 è autenticato e si trova nella propria area personale. Il Nutrizionista associato ha inviato il questionario alimentare Q01 al paziente P01 (stato "Da completare") e Q03 al paziente P03 (stato "Completato"); il paziente P02 non ha questionari alimentari. Q01 contiene una domanda obbligatoria a risposta libera, una domanda obbligatoria a scelta multipla e una domanda facoltativa. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Paziente preme "Compila questionario alimentare".</p>
<p>2. Il Sistema mostra il questionario da compilare.</p>
<p>3. Il Paziente risponde a tutte le domande obbligatorie (testo nella domanda libera, un'opzione nella domanda a scelta multipla).</p>
<p>4. Il Paziente preme "Conferma e Invia".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Compare il messaggio di conferma "Questionario completato il gg/mm/aaaa. Le risposte non sono più modificabili." con i campi in sola lettura e il pulsante "Torna alla home"; su MongoDB il questionario è in stato "Completato" con le risposte cifrate con AES-256 (RNF_FUN_4) e la data di completamento, e la bozza è eliminata; nell'area personale il pulsante "Compila questionario alimentare" non compare più; il Nutrizionista associato vede il questionario tra i "Completati" con la data di completamento (passo 6).</td>
</tr>
</tbody>
</table>

## **2.4 Gestione Nutrizionale**

### **2.4.1 TC_NT_1: Creazione e pubblicazione del piano alimentare personalizzato**

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_NT_1.1</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il nutrizionista N01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a N01, senza piano alimentare), P02 (associato a N01, con piano alimentare) e P04 (non associato a N01); P01 ha un tutore associato. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Viene aperta direttamente la scheda del paziente P04 (/nutrizionista/pazienti/P04).</p>
<p>2. Viene inviata direttamente la richiesta POST /api/nutritionist/patients/P04/meal-plan con un piano valido.</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">La scheda del paziente P04 mostra "Accesso negato: il paziente non è associato al tuo profilo."; la richiesta di creazione del piano è rifiutata (HTTP 403) con lo stesso messaggio; nessun piano alimentare creato su MongoDB (RNF_FUN_3).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_NT_1.2</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il nutrizionista N01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a N01, senza piano alimentare), P02 (associato a N01, con piano alimentare) e P04 (non associato a N01); P01 ha un tutore associato. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Nutrizionista seleziona il paziente P02 dall'elenco.</p>
<p>2. Viene inviata direttamente la richiesta POST /api/nutritionist/patients/P02/meal-plan con un piano valido.</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Nella scheda del paziente P02 non compare il pulsante "Crea piano alimentare" ma solo "Apri piano alimentare"; la richiesta di creazione è rifiutata (HTTP 409) con messaggio "Il paziente ha già un piano alimentare. Per cambiarlo usa Modifica piano alimentare."; il piano esistente resta invariato.</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_NT_1.3</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, AN1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il nutrizionista N01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a N01, senza piano alimentare), P02 (associato a N01, con piano alimentare) e P04 (non associato a N01); P01 ha un tutore associato. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Nutrizionista seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Nutrizionista preme "Crea piano alimentare".</p>
<p>3. Il Nutrizionista inserisce un alimento e la sua porzione in Colazione di lunedì.</p>
<p>4. Il Nutrizionista preme "Annulla".</p>
<p>5. Il Nutrizionista preme di nuovo "Crea piano alimentare".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">I dati inseriti sono scartati e nessun piano alimentare viene creato su MongoDB; il Nutrizionista torna alla scheda del paziente P01, che mostra ancora "Il paziente non ha ancora un piano alimentare." e il pulsante "Crea piano alimentare"; premendolo di nuovo il modulo è vuoto (7.a1–7.a2).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_NT_1.4</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, AN2, PA1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il nutrizionista N01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a N01, senza piano alimentare), P02 (associato a N01, con piano alimentare) e P04 (non associato a N01); P01 ha un tutore associato. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Nutrizionista seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Nutrizionista preme "Crea piano alimentare".</p>
<p>3. Il Nutrizionista compila solo le raccomandazioni, senza alcun pasto.</p>
<p>4. Il Nutrizionista preme "Pubblica piano alimentare".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Pubblicazione bloccata: compare "Il piano non è stato pubblicato: 1 punto da correggere." e, sotto i pasti, "Inserisci almeno un pasto nel piano alimentare."; nessun piano alimentare creato (8.e1).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_NT_1.5</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, AN2, PA2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il nutrizionista N01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a N01, senza piano alimentare), P02 (associato a N01, con piano alimentare) e P04 (non associato a N01); P01 ha un tutore associato. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Nutrizionista seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Nutrizionista preme "Crea piano alimentare".</p>
<p>3. In Colazione di lunedì il Nutrizionista inserisce un alimento lasciando vuota la porzione.</p>
<p>4. Il Nutrizionista preme "Pubblica piano alimentare".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Pubblicazione bloccata: compare "Il piano non è stato pubblicato: 1 punto da correggere."; viene aperta la scheda di Lunedì e sotto "Colazione di lunedì", evidenziata in rosso, compare "Compila alimento e porzione in ogni riga."; nessun piano alimentare creato (8.e1).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_NT_1.6</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, AN2, PA3</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il nutrizionista N01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a N01, senza piano alimentare), P02 (associato a N01, con piano alimentare) e P04 (non associato a N01); P01 ha un tutore associato. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Nutrizionista seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Nutrizionista preme "Crea piano alimentare".</p>
<p>3. Il Nutrizionista prova a scrivere in un campo alimento più di 200 caratteri.</p>
<p>4. Viene inviata direttamente la richiesta POST /api/nutritionist/patients/P01/meal-plan con un alimento di 201 caratteri in Colazione di lunedì.</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Nella GUI i campi alimento e porzione accettano al massimo 200 caratteri; la richiesta con un alimento di 201 caratteri è rifiutata (HTTP 400) con messaggio "Controlla i campi evidenziati." e, per Colazione di lunedì, "Ogni alimento e porzione può avere al massimo 200 caratteri."; nessun piano alimentare creato (8.e1).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_NT_1.7</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, AN2, PA4, RN1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il nutrizionista N01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a N01, senza piano alimentare), P02 (associato a N01, con piano alimentare) e P04 (non associato a N01); P01 ha un tutore associato. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Nutrizionista seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Nutrizionista preme "Crea piano alimentare".</p>
<p>3. Il Nutrizionista prova a scrivere nelle raccomandazioni idriche più di 2000 caratteri.</p>
<p>4. Viene inviata direttamente la richiesta POST /api/nutritionist/patients/P01/meal-plan con pasti validi e raccomandazioni idriche di 2001 caratteri.</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Nella GUI i campi delle raccomandazioni accettano al massimo 2000 caratteri; la richiesta con raccomandazioni idriche di 2001 caratteri è rifiutata (HTTP 400) con messaggio "Controlla i campi evidenziati." e, per le raccomandazioni idriche, "Scrivi al massimo 2000 caratteri."; nessun piano alimentare creato (8.e1).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_NT_1.8</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, AN2, PA4, RN2, CS1</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il nutrizionista N01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a N01, senza piano alimentare), P02 (associato a N01, con piano alimentare) e P04 (non associato a N01); P01 ha un tutore associato. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Nutrizionista seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Nutrizionista preme "Crea piano alimentare".</p>
<p>3. Il Nutrizionista compila un pasto con alimento e porzione e le raccomandazioni.</p>
<p>4. La connessione di rete si interrompe.</p>
<p>5. Il Nutrizionista preme "Pubblica piano alimentare".</p>
<p>6. La connessione viene ripristinata e il Nutrizionista preme di nuovo "Pubblica piano alimentare".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Pubblicazione bloccata: compare "Servizio non raggiungibile, controlla la connessione e riprova."; tutti i dati inseriti restano nel modulo e nessun piano alimentare viene creato; ripristinata la connessione, premendo di nuovo "Pubblica piano alimentare" il piano viene pubblicato (9.e1–9.e2).</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th style="text-align: center;"><strong>Test Case ID</strong></th>
<th style="text-align: center;"><strong>TC_NT_1.9</strong></th>
<th style="text-align: center;"><strong>Test Frame</strong></th>
<th style="text-align: center;"><strong>AS2, PE2, AN2, PA4, RN2, CS2</strong></th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4" style="text-align: center;"><strong>Pre-condizione</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Il nutrizionista N01 è autenticato e si trova nella sezione "I miei pazienti". Sono registrati i pazienti P01 (associato a N01, senza piano alimentare), P02 (associato a N01, con piano alimentare) e P04 (non associato a N01); P01 ha un tutore associato. Connessione attiva.</td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Flusso di eventi</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><p>1. Il Nutrizionista seleziona il paziente P01 dall'elenco.</p>
<p>2. Il Nutrizionista preme "Crea piano alimentare".</p>
<p>3. Il Nutrizionista compila pasti di più giorni con alimento e porzione in ogni riga.</p>
<p>4. Il Nutrizionista compila le raccomandazioni idriche e nutrizionali.</p>
<p>5. Il Nutrizionista preme "Pubblica piano alimentare".</p></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;"><strong>Oracolo</strong></td>
</tr>
<tr>
<td colspan="4" style="text-align: center;">Compare "Piano alimentare pubblicato." con "I pasti e le raccomandazioni sono salvati nel piano del paziente." e il pulsante "Torna ai pazienti"; su MongoDB il piano è salvato con la data di creazione, con alimenti, porzioni e raccomandazioni cifrati con AES-256 (RNF_FUN_4); la scheda del paziente mostra "Apri piano alimentare"; il piano è consultabile dal paziente P01 (RF_PZ_3) e dal tutore associato (RF_TT_1) (passo 9).</td>
</tr>
</tbody>
</table>
