import type { IdCategoria } from "./categorie";

// Banca delle parole (#88). Ogni gruppo elenca le parole di una sottocategoria per
// familiarità (1 = comunissima, 3 = meno comune). Una parola che sta in più sottocategorie
// compare in ognuna e viene unita: così ha tutte le categorie che le spettano, condizione
// che rende corretto il risolutore di INTRUSO_SEMANTICO (es. gallina: fattoria e uccelli).
// Singolare e senza articolo, al massimo 30 caratteri.

export type Familiarita = 1 | 2 | 3;
export type ParteDelDiscorso = "NOME" | "AGGETTIVO" | "VERBO";

export type Parola = {
  parola: string;
  categorie: readonly IdCategoria[];
  familiarita: Familiarita;
  parteDelDiscorso: ParteDelDiscorso;
};

type Gruppo = {
  categoria: IdCategoria;
  parole: readonly [readonly string[], readonly string[], readonly string[]];
};

const GRUPPI: readonly Gruppo[] = [
  // Animali
  {
    categoria: "ANIMALI_DELLA_FATTORIA",
    parole: [
      [
        "mucca",
        "maiale",
        "pecora",
        "gallina",
        "cavallo",
        "capra",
        "asino",
        "coniglio",
        "oca",
        "anatra",
      ],
      ["tacchino", "vitello", "agnello", "pulcino", "bue", "toro"],
      ["mulo", "puledro", "capretto", "faraona"],
    ],
  },
  {
    categoria: "ANIMALI_DOMESTICI",
    parole: [
      ["cane", "gatto", "coniglio", "pappagallo", "criceto"],
      ["canarino", "tartaruga", "pesce rosso"],
      ["cocorita", "porcellino d'india", "furetto"],
    ],
  },
  {
    categoria: "ANIMALI_DELLO_ZOO",
    parole: [
      ["leone", "elefante", "giraffa", "tigre", "scimmia", "zebra", "orso"],
      [
        "ippopotamo",
        "rinoceronte",
        "canguro",
        "coccodrillo",
        "pinguino",
        "leopardo",
      ],
      ["gorilla", "ghepardo", "fenicottero", "panda", "koala"],
    ],
  },
  {
    categoria: "MAMMIFERI",
    parole: [
      [
        "cane",
        "gatto",
        "mucca",
        "maiale",
        "pecora",
        "cavallo",
        "capra",
        "asino",
        "coniglio",
        "criceto",
        "leone",
        "elefante",
        "giraffa",
        "tigre",
        "scimmia",
        "zebra",
        "orso",
        "topo",
      ],
      [
        "vitello",
        "agnello",
        "bue",
        "toro",
        "ippopotamo",
        "rinoceronte",
        "canguro",
        "leopardo",
        "volpe",
        "lupo",
        "cervo",
        "scoiattolo",
      ],
      [
        "mulo",
        "puledro",
        "capretto",
        "gorilla",
        "ghepardo",
        "panda",
        "koala",
        "furetto",
        "porcellino d'india",
        "riccio",
      ],
    ],
  },
  {
    categoria: "UCCELLI",
    parole: [
      [
        "gallina",
        "anatra",
        "oca",
        "piccione",
        "passero",
        "pappagallo",
        "aquila",
      ],
      [
        "tacchino",
        "pulcino",
        "canarino",
        "pinguino",
        "gabbiano",
        "rondine",
        "gufo",
        "cigno",
        "corvo",
        "merlo",
        "struzzo",
      ],
      [
        "fenicottero",
        "faraona",
        "cocorita",
        "pettirosso",
        "cicogna",
        "falco",
        "picchio",
        "airone",
      ],
    ],
  },
  {
    categoria: "PESCI",
    parole: [
      ["tonno", "salmone", "trota", "sardina", "merluzzo"],
      [
        "pesce rosso",
        "squalo",
        "acciuga",
        "sogliola",
        "orata",
        "spigola",
        "pesce spada",
        "carpa",
      ],
      ["luccio", "cernia", "sgombro", "triglia", "anguilla", "dentice"],
    ],
  },
  {
    categoria: "INSETTI",
    parole: [
      ["ape", "mosca", "formica", "farfalla", "zanzara"],
      ["coccinella", "grillo", "cavalletta", "vespa", "libellula", "lucciola"],
      ["cicala", "mantide", "calabrone", "maggiolino", "tarma"],
    ],
  },

  // Cibo. Il pomodoro sta in frutta e in verdura: chi legge può metterlo in entrambe.
  // Allo stesso modo fico e limone sono anche alberi.
  {
    categoria: "FRUTTA",
    parole: [
      [
        "mela",
        "pera",
        "banana",
        "arancia",
        "fragola",
        "limone",
        "uva",
        "pesca",
        "ciliegia",
      ],
      [
        "albicocca",
        "prugna",
        "anguria",
        "melone",
        "kiwi",
        "ananas",
        "mandarino",
        "fico",
        "pomodoro",
      ],
      [
        "melograno",
        "cachi",
        "lampone",
        "mirtillo",
        "nespola",
        "pompelmo",
        "mango",
      ],
    ],
  },
  {
    categoria: "VERDURA",
    parole: [
      [
        "carota",
        "patata",
        "pomodoro",
        "insalata",
        "cipolla",
        "zucchina",
        "peperone",
        "fagiolo",
      ],
      [
        "melanzana",
        "cavolo",
        "sedano",
        "finocchio",
        "carciofo",
        "pisello",
        "zucca",
        "aglio",
        "cetriolo",
      ],
      [
        "asparago",
        "ravanello",
        "porro",
        "cavolfiore",
        "radicchio",
        "rucola",
        "bietola",
        "cardo",
      ],
    ],
  },
  {
    categoria: "DOLCI",
    parole: [
      ["torta", "gelato", "biscotto", "cioccolato", "caramella", "budino"],
      ["crostata", "panettone", "pandoro", "cornetto", "tiramisù", "bignè"],
      ["cannolo", "sfogliatella", "pastiera", "babà", "zeppola"],
    ],
  },
  {
    categoria: "BEVANDE",
    parole: [
      ["acqua", "latte", "caffè", "tè", "succo", "aranciata"],
      ["camomilla", "cioccolata", "limonata", "tisana", "spremuta", "frullato"],
      ["centrifugato", "cedrata", "chinotto", "gazzosa"],
    ],
  },
  {
    categoria: "FORMAGGI",
    parole: [
      ["mozzarella", "parmigiano", "ricotta"],
      ["pecorino", "gorgonzola", "stracchino", "provolone", "fontina"],
      ["scamorza", "caciotta", "taleggio", "asiago", "burrata"],
    ],
  },

  // Casa
  {
    categoria: "MOBILI",
    parole: [
      ["tavolo", "sedia", "letto", "armadio", "divano", "poltrona"],
      [
        "comodino",
        "libreria",
        "scrivania",
        "cassettiera",
        "credenza",
        "mensola",
      ],
      [
        "sgabello",
        "panca",
        "cassapanca",
        "vetrina",
        "attaccapanni",
        "specchiera",
      ],
    ],
  },
  {
    categoria: "UTENSILI_DA_CUCINA",
    parole: [
      [
        "pentola",
        "padella",
        "coltello",
        "forchetta",
        "cucchiaio",
        "piatto",
        "bicchiere",
      ],
      [
        "mestolo",
        "tazza",
        "scolapasta",
        "grattugia",
        "tagliere",
        "teiera",
        "caffettiera",
      ],
      [
        "schiumarola",
        "colino",
        "frusta",
        "mattarello",
        "apribottiglie",
        "cavatappi",
      ],
    ],
  },
  {
    categoria: "ELETTRODOMESTICI",
    parole: [
      ["frigorifero", "lavatrice", "forno", "televisore", "aspirapolvere"],
      [
        "lavastoviglie",
        "frullatore",
        "ferro da stiro",
        "asciugacapelli",
        "tostapane",
        "microonde",
      ],
      ["congelatore", "condizionatore", "ventilatore", "stufa", "bollitore"],
    ],
  },
  {
    categoria: "STANZE",
    parole: [
      ["cucina", "bagno", "camera", "salotto"],
      [
        "soggiorno",
        "cantina",
        "soffitta",
        "corridoio",
        "balcone",
        "ingresso",
        "terrazzo",
      ],
      ["ripostiglio", "mansarda", "lavanderia", "veranda"],
    ],
  },

  // Abbigliamento
  {
    categoria: "VESTITI",
    parole: [
      ["maglia", "gonna", "camicia", "giacca", "cappotto", "pantalone"],
      ["maglione", "felpa", "gilet", "pigiama", "impermeabile", "giubbotto"],
      ["tailleur", "salopette", "smoking", "vestaglia", "canottiera"],
    ],
  },
  {
    categoria: "CALZATURE",
    parole: [
      ["scarpa", "stivale", "pantofola", "ciabatta", "sandalo"],
      ["scarpone", "mocassino", "zoccolo", "stivaletto"],
      ["sabot", "galoscia", "infradito"],
    ],
  },
  {
    categoria: "ACCESSORI",
    parole: [
      ["cappello", "sciarpa", "guanto", "cintura", "borsa", "ombrello"],
      ["cravatta", "portafoglio", "foulard", "berretto", "orologio"],
      ["papillon", "ventaglio", "spilla", "collana", "bracciale"],
    ],
  },

  // Trasporti
  {
    categoria: "MEZZI_DI_TERRA",
    parole: [
      ["automobile", "autobus", "treno", "bicicletta", "moto"],
      [
        "camion",
        "tram",
        "taxi",
        "furgone",
        "metropolitana",
        "pullman",
        "motorino",
      ],
      ["trattore", "tandem", "filobus", "risciò", "carrozza"],
    ],
  },
  {
    categoria: "MEZZI_D_ACQUA",
    parole: [
      ["barca", "nave", "traghetto"],
      [
        "gondola",
        "canoa",
        "motoscafo",
        "gommone",
        "zattera",
        "veliero",
        "sottomarino",
      ],
      [
        "pedalò",
        "catamarano",
        "transatlantico",
        "chiatta",
        "kayak",
        "piroscafo",
      ],
    ],
  },
  {
    categoria: "MEZZI_D_ARIA",
    parole: [
      ["aereo", "elicottero", "aeroplano"],
      ["mongolfiera", "aliante", "dirigibile", "idrovolante"],
      ["deltaplano", "parapendio", "razzo"],
    ],
  },

  // Natura
  {
    categoria: "FIORI",
    parole: [
      ["rosa", "margherita", "girasole", "tulipano", "garofano"],
      [
        "giglio",
        "orchidea",
        "papavero",
        "ciclamino",
        "geranio",
        "gelsomino",
        "mimosa",
        "lavanda",
      ],
      [
        "camelia",
        "gardenia",
        "azalea",
        "ortensia",
        "fiordaliso",
        "primula",
        "narciso",
      ],
    ],
  },
  {
    categoria: "ALBERI",
    parole: [
      ["pino", "quercia", "abete", "ulivo", "palma"],
      [
        "castagno",
        "faggio",
        "betulla",
        "salice",
        "cipresso",
        "pioppo",
        "acero",
      ],
      [
        "platano",
        "larice",
        "frassino",
        "tiglio",
        "olmo",
        "sequoia",
        "fico",
        "limone",
      ],
    ],
  },
  {
    categoria: "TEMPO_ATMOSFERICO",
    parole: [
      ["pioggia", "neve", "vento", "sole", "nuvola"],
      ["nebbia", "grandine", "temporale", "arcobaleno", "brina"],
      ["rugiada", "bufera", "acquazzone", "tramontana", "foschia", "nevischio"],
    ],
  },
  {
    categoria: "PAESAGGI",
    parole: [
      ["mare", "montagna", "lago", "fiume", "bosco", "spiaggia", "collina"],
      ["valle", "prato", "cascata", "isola", "deserto", "foresta", "ruscello"],
      ["scogliera", "ghiacciaio", "laguna", "pianura", "vulcano", "altopiano"],
    ],
  },

  // Mestieri
  {
    categoria: "ARTIGIANI",
    parole: [
      ["falegname", "idraulico", "elettricista", "sarto", "muratore"],
      [
        "calzolaio",
        "fabbro",
        "imbianchino",
        "orologiaio",
        "tappezziere",
        "vetraio",
      ],
      ["ebanista", "ceramista", "restauratore", "liutaio", "orafo"],
    ],
  },
  {
    categoria: "MESTIERI_DEL_CIBO",
    parole: [
      ["cuoco", "panettiere", "pizzaiolo", "cameriere", "macellaio"],
      [
        "pasticciere",
        "fruttivendolo",
        "pescivendolo",
        "salumiere",
        "gelataio",
        "barista",
      ],
      ["casaro", "fornaio", "mugnaio", "pastaio"],
    ],
  },
  {
    categoria: "SERVIZI",
    parole: [
      ["postino", "maestro", "vigile", "autista", "parrucchiere", "pompiere"],
      [
        "giardiniere",
        "barbiere",
        "bibliotecario",
        "edicolante",
        "tassista",
        "bidello",
      ],
      ["portinaio", "spazzino", "fattorino", "guardiano", "archivista"],
    ],
  },

  // Tempo libero
  {
    categoria: "SPORT",
    parole: [
      ["calcio", "tennis", "nuoto", "ciclismo", "corsa", "sci"],
      [
        "pallavolo",
        "pallacanestro",
        "ginnastica",
        "golf",
        "bocce",
        "pattinaggio",
        "equitazione",
      ],
      ["scherma", "canottaggio", "vela", "atletica", "curling"],
    ],
  },
  {
    categoria: "STRUMENTI_MUSICALI",
    parole: [
      ["pianoforte", "chitarra", "violino", "tamburo", "tromba", "flauto"],
      [
        "fisarmonica",
        "arpa",
        "clarinetto",
        "sassofono",
        "mandolino",
        "xilofono",
      ],
      ["violoncello", "contrabbasso", "oboe", "fagotto", "trombone", "ukulele"],
    ],
  },
  {
    categoria: "GIOCHI",
    parole: [
      ["tombola", "dama", "puzzle", "domino", "aquilone", "altalena"],
      [
        "cruciverba",
        "trottola",
        "girotondo",
        "nascondino",
        "bambola",
        "peluche",
      ],
      ["sudoku", "burraco", "briscola", "mikado"],
    ],
  },
];

/** Unisce le parole ripetute in più gruppi: tutte le categorie, familiarità più comune. */
function costruisciParole(gruppi: readonly Gruppo[]): Parola[] {
  const perParola = new Map<
    string,
    { categorie: Set<IdCategoria>; familiarita: Familiarita }
  >();
  for (const { categoria, parole } of gruppi) {
    parole.forEach((elenco, indice) => {
      const familiarita = (indice + 1) as Familiarita;
      for (const parola of elenco) {
        const voce = perParola.get(parola);
        if (voce) {
          voce.categorie.add(categoria);
          voce.familiarita = Math.min(
            voce.familiarita,
            familiarita,
          ) as Familiarita;
        } else {
          perParola.set(parola, {
            categorie: new Set([categoria]),
            familiarita,
          });
        }
      }
    });
  }
  return [...perParola].map(([parola, { categorie, familiarita }]) => ({
    parola,
    categorie: [...categorie],
    familiarita,
    parteDelDiscorso: "NOME",
  }));
}

export const PAROLE: readonly Parola[] = costruisciParole(GRUPPI);
