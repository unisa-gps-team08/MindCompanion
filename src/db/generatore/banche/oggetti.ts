// Oggetti quotidiani per ABBINAMENTO_COPPIE (#90). `indizio` completa la frase del secondo aiuto
// "Era una cosa che si usa …": è diverso per ogni oggetto e non lo nomina mai, così l'aiuto
// restringe la scelta senza svelare la risposta. Da L4 gli oggetti di un esercizio sono della
// stessa categoria, quindi ogni categoria ha almeno 5 oggetti (le opzioni di L5).

export const CATEGORIE_OGGETTI = [
  "CUCINA",
  "BAGNO",
  "PERSONALI",
  "SCRIVANIA",
  "CASA",
  "ATTREZZI",
  "SVAGO",
] as const;
export type CategoriaOggetto = (typeof CATEGORIE_OGGETTI)[number];

export type Oggetto = {
  oggetto: string;
  categoria: CategoriaOggetto;
  indizio: string;
};

const voce = (
  categoria: CategoriaOggetto,
  oggetto: string,
  indizio: string,
): Oggetto => ({ oggetto, categoria, indizio });

export const OGGETTI: readonly Oggetto[] = [
  voce("CUCINA", "cucchiaio", "per mangiare la minestra"),
  voce("CUCINA", "forchetta", "per mangiare gli spaghetti"),
  voce("CUCINA", "piatto", "per servire il pranzo"),
  voce("CUCINA", "bicchiere", "per bere l'acqua"),
  voce("CUCINA", "tazza", "per bere il caffè"),
  voce("CUCINA", "pentola", "per cuocere la pasta"),
  voce("CUCINA", "padella", "per friggere le uova"),
  voce("CUCINA", "mestolo", "per servire il brodo"),
  voce("CUCINA", "tovagliolo", "per pulirsi la bocca a tavola"),

  voce("BAGNO", "spazzolino", "per lavarsi i denti"),
  voce("BAGNO", "pettine", "per sistemare i capelli"),
  voce("BAGNO", "asciugamano", "dopo la doccia"),
  voce("BAGNO", "sapone", "per lavarsi le mani"),
  voce("BAGNO", "shampoo", "per lavare i capelli"),
  voce("BAGNO", "crema", "per ammorbidire la pelle"),
  voce("BAGNO", "specchio", "per guardarsi la mattina"),
  voce("BAGNO", "phon", "per asciugare i capelli"),

  voce("PERSONALI", "chiavi", "per aprire la porta di casa"),
  voce("PERSONALI", "ombrello", "quando piove"),
  voce("PERSONALI", "occhiali", "per vedere meglio"),
  voce("PERSONALI", "portafoglio", "per tenere i soldi"),
  voce("PERSONALI", "orologio", "per sapere che ore sono"),
  voce("PERSONALI", "borsa", "per portare le proprie cose"),
  voce("PERSONALI", "cappello", "per ripararsi dal sole"),
  voce("PERSONALI", "guanti", "per scaldarsi le mani"),
  voce("PERSONALI", "fazzoletto", "per soffiarsi il naso"),

  voce("SCRIVANIA", "penna", "per scrivere una lettera"),
  voce("SCRIVANIA", "matita", "per disegnare"),
  voce("SCRIVANIA", "gomma", "per cancellare"),
  voce("SCRIVANIA", "forbici", "per tagliare la carta"),
  voce("SCRIVANIA", "righello", "per tracciare linee dritte"),
  voce("SCRIVANIA", "quaderno", "per prendere appunti"),
  voce("SCRIVANIA", "busta", "per spedire la posta"),
  voce("SCRIVANIA", "colla", "per attaccare i fogli"),
  voce("SCRIVANIA", "calendario", "per segnare gli appuntamenti"),

  voce("CASA", "scopa", "per spazzare il pavimento"),
  voce("CASA", "secchio", "per portare l'acqua"),
  voce("CASA", "lampada", "per fare luce di sera"),
  voce("CASA", "sveglia", "per alzarsi in orario"),
  voce("CASA", "cuscino", "per appoggiare la testa a letto"),
  voce("CASA", "coperta", "per stare al caldo sul divano"),
  voce("CASA", "telecomando", "per cambiare canale"),
  voce("CASA", "ferro da stiro", "per stirare le camicie"),
  voce("CASA", "vaso", "per mettere i fiori"),

  voce("ATTREZZI", "martello", "per piantare i chiodi"),
  voce("ATTREZZI", "cacciavite", "per stringere le viti"),
  voce("ATTREZZI", "pinza", "per afferrare i fili"),
  voce("ATTREZZI", "metro", "per misurare una parete"),
  voce("ATTREZZI", "scala", "per arrivare in alto"),
  voce("ATTREZZI", "annaffiatoio", "per bagnare le piante"),
  voce("ATTREZZI", "torcia", "per vedere al buio"),
  voce("ATTREZZI", "trapano", "per fare i buchi nel muro"),

  voce("SVAGO", "pallone", "per giocare a calcio"),
  voce("SVAGO", "carte da gioco", "per giocare a briscola"),
  voce("SVAGO", "libro", "per leggere una storia"),
  voce("SVAGO", "giornale", "per leggere le notizie"),
  voce("SVAGO", "radio", "per ascoltare la musica"),
  voce("SVAGO", "macchina fotografica", "per scattare le foto"),
  voce("SVAGO", "aquilone", "nei giorni di vento"),
  voce("SVAGO", "dadi", "nei giochi da tavolo"),
];
