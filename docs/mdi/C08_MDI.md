![Logo MindCompanion](images/fig_01.png)

# Manuale Di Installazione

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
| 07/12/2026 | 0.1 | Creazione manuale di installazione | Gaetano Frati |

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

- [1. Introduzione](#1-introduzione)
  - [1.1 Cosa serve](#11-cosa-serve)
    - [1.1.1 Per l'avvio con Docker (modalità consigliata)](#111-per-lavvio-con-docker-modalità-consigliata)
    - [1.1.2 Per l'avvio fuori da Docker (in locale)](#112-per-lavvio-fuori-da-docker-in-locale)
  - [1.2 Come avviare l'applicazione](#12-come-avviare-lapplicazione)
    - [1.2.1 Opzione 1: Avvio con Docker (consigliata)](#121-opzione-1-avvio-con-docker-consigliata)
    - [1.2.2 Opzione 2: Avvio fuori da Docker (in locale)](#122-opzione-2-avvio-fuori-da-docker-in-locale)

---

# 1. Introduzione

MindCompanion è un'applicazione web sviluppata dal team C08 utilizzando Next.js 16 con TypeScript, React 19, Tailwind CSS 4 e MongoDB 8.0 gestito tramite Mongoose.

Il presente manuale descrive i prerequisiti e i passaggi necessari per installare, configurare e avviare l'applicazione in ambiente locale. Il progetto supporta due modalità di avvio:

- **Avvio tramite Docker (modalità consigliata):** prepara e avvia automaticamente sia l'applicazione web sia il database MongoDB, applicando lo schema e i dati fittizi iniziali senza necessità di configurazioni manuali.

- **Avvio in locale (fuori da Docker):** consente di eseguire l'applicazione direttamente sul proprio computer, collegandola a un'istanza MongoDB 8.0 già disponibile.

## 1.1 Cosa serve

Prima di procedere, assicurarsi di avere copiato la repository del progetto sul proprio computer e di eseguire tutti i comandi dalla cartella radice della repository.

### 1.1.1 **Per l'avvio con Docker (modalità consigliata)**

- **Docker Desktop** configurato per container Linux, oppure **Docker Engine** con **Docker Compose v2**.

- **Docker Compose v2.22 o superiore** (solo se si desidera utilizzare la modalità di sviluppo con sincronizzazione automatica dei sorgenti).

### 1.1.2 **Per l'avvio fuori da Docker (in locale)**

- **Node.js 24**.

- **pnpm 10.33.2** (versione allineata a quella usata nella configurazione del progetto e in CI), installabile tramite npm con il comando: `npm install --global pnpm@10.33.2`

- Un'istanza di **MongoDB 8.0** raggiungibile dal proprio computer.

## 1.2 **Come avviare l'applicazione**

### 1.2.1 **Opzione 1: Avvio con Docker (consigliata)**

Questa procedura avvia sia il servizio applicativo (web) sia il database (mongodb), configurando automaticamente la variabile `MONGODB_URI=mongodb://mongodb:27017/mindcompanion` sulla rete interna di Docker Compose e popolando il database con lo schema e i dati fittizi condivisi.

1.  **Aprire il terminale** e posizionarsi nella cartella radice della repository.

2.  **Avviare l'applicazione e il database** eseguendo: `docker compose up --build --wait` Il comando costruisce l'immagine dell'applicazione, inizializza il database e attende che i servizi web e mongodb siano pronti.

    1.  *Nota per lo sviluppo:* per sincronizzare automaticamente le modifiche ai sorgenti nel container (e ricostruire l'immagine al variare di Dockerfile, package.json o pnpm-lock.yaml), utilizzare: `docker compose up --build --watch` Per terminare la sessione premere Ctrl+C.

3.  **Verificare l'avvio nel browser:**

    1.  Aprire <http://127.0.0.1:3000> per accedere alla pagina iniziale dell'applicazione.

    2.  Aprire <http://127.0.0.1:3000/api/health> per verificare lo stato dell'ambiente: se l'applicazione e MongoDB funzionano correttamente viene restituito lo stato HTTP 200 con {"status":"ok"}; in caso di indisponibilità del database viene restituito HTTP 503 con {"status":"unavailable"}.

#### **Configurazioni e comandi utili con Docker**

- **Cambiare la porta locale:** se la porta 3000 è occupata, creare o modificare il file .env nella radice del progetto (escluso da Git) aggiungendo: `APP_PORT=3001` Riavviando i servizi, l'applicazione risponderà su <http://127.0.0.1:3001>.

- **Controllare lo stato dei servizi e i log:**

`docker compose ps`

`docker compose logs --tail 100 web mongodb`

- **Riapplicare schema e seed del database (o ripartire da un database pulito):**

  - Per aggiornare schema e dati fittizi: `docker compose run --rm db-setup`

  - Per cancellare i dati locali e riapplicare schema e seed da zero: `docker compose run --rm db-setup node src/db/setup/applica.mjs --reset`

- **Fermare l'applicazione:**

  - Per arrestare i container conservando i dati nel volume mongodb-data: `docker compose down`

  - Per arrestare i container ed eliminare anche i dati locali del database: `docker compose down --volumes`

### 1.2.2 **Opzione 2: Avvio fuori da Docker (in locale)**

Seguire questi passaggi se si preferisce avviare l'applicazione direttamente sul proprio computer senza Docker.

1.  **Installare la versione richiesta di pnpm** (se non già presente): `npm install --global pnpm@10.33.2`

2.  **Installare le dipendenze del progetto** dalla cartella radice della repository: `pnpm install --frozen-lockfile` Il comando installa esattamente le versioni bloccate nel lockfile.

3.  **Configurare la connessione al database:** creare un file .env.local nella radice del progetto e impostare la variabile MONGODB_URI con l'indirizzo della propria istanza MongoDB 8.0 raggiungibile (il database MongoDB di Docker Compose opera su una rete interna non accessibile direttamente dall'host). Senza un MONGODB_URI valido, l'endpoint /api/health risponderà con errore HTTP 503.

4.  **Avviare l'applicazione:**

    1.  **In modalità sviluppo:** `pnpm dev`

    2.  **In modalità produzione:** eseguire prima la build (che include il controllo dei tipi TypeScript) e poi avviare il server con:

    3. ``` sh
       pnpm build
       pnpm start
       ```

**Verificare l'avvio nel browser:**

- Aprire <http://localhost:3000> per accedere alla home dell'applicazione.

Aprire <http://localhost:3000/api/health> e verificare che risponda con HTTP 200 e {"status":"ok"}.
