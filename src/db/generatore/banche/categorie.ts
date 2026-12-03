// Albero delle categorie (#88). Le aree non hanno padre; gli antenati di una parola si
// ricavano da `padre`, non si scrivono nelle parole. `nome` è l'etichetta mostrata come
// opzione (CATEGORIA_PAROLA); singolare e plurale servono agli aiuti.

export type Categoria = {
  id: string;
  nome: string;
  singolare: string;
  plurale: string;
  padre?: string;
};

const area = (
  id: string,
  nome: string,
  singolare: string,
  plurale: string,
): Categoria => ({
  id,
  nome,
  singolare,
  plurale,
});
const sotto = (
  padre: string,
  id: string,
  nome: string,
  singolare: string,
  plurale: string,
): Categoria => ({
  id,
  nome,
  singolare,
  plurale,
  padre,
});

export const CATEGORIE = [
  area("ANIMALI", "Animali", "animale", "animali"),
  sotto(
    "ANIMALI",
    "ANIMALI_DELLA_FATTORIA",
    "Animali della fattoria",
    "animale della fattoria",
    "animali della fattoria",
  ),
  sotto(
    "ANIMALI",
    "ANIMALI_DOMESTICI",
    "Animali domestici",
    "animale domestico",
    "animali domestici",
  ),
  sotto(
    "ANIMALI",
    "ANIMALI_DELLO_ZOO",
    "Animali dello zoo",
    "animale dello zoo",
    "animali dello zoo",
  ),
  sotto("ANIMALI", "MAMMIFERI", "Mammiferi", "mammifero", "mammiferi"),
  sotto("ANIMALI", "UCCELLI", "Uccelli", "uccello", "uccelli"),
  sotto("ANIMALI", "PESCI", "Pesci", "pesce", "pesci"),
  sotto("ANIMALI", "INSETTI", "Insetti", "insetto", "insetti"),

  area("CIBO", "Cibo", "cibo", "cibi"),
  sotto("CIBO", "FRUTTA", "Frutta", "frutto", "frutti"),
  sotto("CIBO", "VERDURA", "Verdura", "verdura", "verdure"),
  sotto("CIBO", "DOLCI", "Dolci", "dolce", "dolci"),
  sotto("CIBO", "BEVANDE", "Bevande", "bevanda", "bevande"),
  sotto("CIBO", "FORMAGGI", "Formaggi", "formaggio", "formaggi"),

  area("CASA", "Casa", "cosa di casa", "cose di casa"),
  sotto("CASA", "MOBILI", "Mobili", "mobile", "mobili"),
  sotto(
    "CASA",
    "UTENSILI_DA_CUCINA",
    "Utensili da cucina",
    "utensile da cucina",
    "utensili da cucina",
  ),
  sotto(
    "CASA",
    "ELETTRODOMESTICI",
    "Elettrodomestici",
    "elettrodomestico",
    "elettrodomestici",
  ),
  sotto("CASA", "STANZE", "Stanze", "stanza", "stanze"),

  area(
    "ABBIGLIAMENTO",
    "Abbigliamento",
    "capo di abbigliamento",
    "capi di abbigliamento",
  ),
  sotto("ABBIGLIAMENTO", "VESTITI", "Vestiti", "vestito", "vestiti"),
  sotto("ABBIGLIAMENTO", "CALZATURE", "Calzature", "calzatura", "calzature"),
  sotto("ABBIGLIAMENTO", "ACCESSORI", "Accessori", "accessorio", "accessori"),

  area("TRASPORTI", "Trasporti", "mezzo di trasporto", "mezzi di trasporto"),
  sotto(
    "TRASPORTI",
    "MEZZI_DI_TERRA",
    "Mezzi di terra",
    "mezzo di terra",
    "mezzi di terra",
  ),
  sotto(
    "TRASPORTI",
    "MEZZI_D_ACQUA",
    "Mezzi d'acqua",
    "mezzo d'acqua",
    "mezzi d'acqua",
  ),
  sotto(
    "TRASPORTI",
    "MEZZI_D_ARIA",
    "Mezzi d'aria",
    "mezzo d'aria",
    "mezzi d'aria",
  ),

  area("NATURA", "Natura", "elemento della natura", "elementi della natura"),
  sotto("NATURA", "FIORI", "Fiori", "fiore", "fiori"),
  sotto("NATURA", "ALBERI", "Alberi", "albero", "alberi"),
  sotto(
    "NATURA",
    "TEMPO_ATMOSFERICO",
    "Tempo atmosferico",
    "fenomeno del tempo",
    "fenomeni del tempo",
  ),
  sotto("NATURA", "PAESAGGI", "Paesaggi", "paesaggio", "paesaggi"),

  area("MESTIERI", "Mestieri", "mestiere", "mestieri"),
  sotto("MESTIERI", "ARTIGIANI", "Artigiani", "artigiano", "artigiani"),
  sotto(
    "MESTIERI",
    "MESTIERI_DEL_CIBO",
    "Mestieri del cibo",
    "mestiere del cibo",
    "mestieri del cibo",
  ),
  sotto(
    "MESTIERI",
    "SERVIZI",
    "Servizi",
    "mestiere di servizio",
    "mestieri di servizio",
  ),

  area("TEMPO_LIBERO", "Tempo libero", "passatempo", "passatempi"),
  sotto("TEMPO_LIBERO", "SPORT", "Sport", "sport", "sport"),
  sotto(
    "TEMPO_LIBERO",
    "STRUMENTI_MUSICALI",
    "Strumenti musicali",
    "strumento musicale",
    "strumenti musicali",
  ),
  sotto("TEMPO_LIBERO", "GIOCHI", "Giochi", "gioco", "giochi"),
] as const satisfies readonly Categoria[];

export type IdCategoria = (typeof CATEGORIE)[number]["id"];
