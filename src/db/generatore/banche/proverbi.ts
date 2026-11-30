import type { Familiarita } from "./parole";

// Proverbi (#88) con completamento di una sola parola. L'indizio è il secondo aiuto e non
// contiene mai il completamento. `parteDelDiscorso` serve a scegliere distrattori della stessa
// forma della risposta.

export type ParteDelDiscorsoProverbio = "NOME" | "VERBO" | "AGGETTIVO" | "ALTRO";

export type Proverbio = {
  prefisso: string;
  completamento: string;
  indizio: string;
  familiarita: Familiarita;
  parteDelDiscorso: ParteDelDiscorsoProverbio;
};

const p = (
  familiarita: Familiarita,
  parteDelDiscorso: ParteDelDiscorsoProverbio,
  prefisso: string,
  completamento: string,
  indizio: string,
): Proverbio => ({ prefisso, completamento, indizio, familiarita, parteDelDiscorso });

export const PROVERBI: readonly Proverbio[] = [
  p(1, "NOME", "Chi dorme non piglia", "pesci", "Parla di animali che nuotano nel mare."),
  p(1, "ALTRO", "Chi va piano va sano e va", "lontano", "Indica una grande distanza."),
  p(1, "NOME", "Tra il dire e il fare c'è di mezzo il", "mare", "È una grande distesa d'acqua salata."),
  p(1, "NOME", "L'abito non fa il", "monaco", "È un religioso che vive in convento."),
  p(1, "ALTRO", "Meglio tardi che", "mai", "È il contrario di sempre."),
  p(1, "NOME", "Chi trova un amico trova un", "tesoro", "È qualcosa di molto prezioso, come un forziere."),
  p(1, "NOME", "Il mattino ha l'oro in", "bocca", "È la parte del viso con cui parliamo."),
  p(2, "NOME", "Chi semina vento raccoglie", "tempesta", "È un brutto tempo, con vento e pioggia forti."),
  p(1, "NOME", "Non c'è rosa senza", "spine", "Sono le punte che pungono sul gambo."),
  p(1, "VERBO", "Can che abbaia non", "morde", "È quello che fa un cane con i denti."),
  p(1, "VERBO", "Rosso di sera bel tempo si", "spera", "Vuol dire aspettarsi qualcosa di bello."),
  p(1, "ALTRO", "Tutto è bene quel che finisce", "bene", "È il contrario di male."),
  p(1, "AGGETTIVO", "L'erba del vicino è sempre più", "verde", "È il colore dei prati."),
  p(1, "VERBO", "Chi cerca", "trova", "È quello che succede quando scopri ciò che cercavi."),
  p(1, "AGGETTIVO", "Ride bene chi ride", "ultimo", "Chi viene dopo tutti gli altri."),
  p(2, "VERBO", "Paese che vai usanza che", "trovi", "Vuol dire scoprire, incontrare."),
  p(2, "NOME", "Non tutte le ciambelle riescono col", "buco", "È il foro al centro della ciambella."),
  p(2, "ALTRO", "Chi fa da sé fa per", "tre", "È un numero, viene dopo il due."),
  p(1, "NOME", "Il buongiorno si vede dal", "mattino", "È la prima parte della giornata."),
  p(1, "ALTRO", "Meglio un uovo oggi che una gallina", "domani", "È il giorno dopo oggi."),
  p(2, "NOME", "A caval donato non si guarda in", "bocca", "È la parte del viso dove ci sono i denti."),
  p(1, "VERBO", "Chi tace", "acconsente", "Vuol dire dire di sì, essere d'accordo."),
  p(2, "NOME", "Gallina vecchia fa buon", "brodo", "Si prepara bollendo la carne in pentola."),
  p(2, "VERBO", "Occhio non vede cuore non", "duole", "Vuol dire soffrire, stare in pena."),
  p(1, "VERBO", "Quando il gatto non c'è i topi", "ballano", "È quello che si fa a una festa con la musica."),
  p(2, "VERBO", "Chi si accontenta", "gode", "Vuol dire essere soddisfatti."),
  p(2, "VERBO", "L'appetito vien", "mangiando", "È quello che si fa a tavola."),
  p(3, "AGGETTIVO", "Moglie e buoi dei paesi", "tuoi", "Indica che qualcosa appartiene a te."),
  p(1, "VERBO", "Natale con i tuoi, Pasqua con chi", "vuoi", "Indica un desiderio, una scelta libera."),
  p(3, "NOME", "Chi ha tempo non aspetti", "tempo", "Si misura con l'orologio."),
  p(2, "NOME", "Il lupo perde il pelo ma non il", "vizio", "È una cattiva abitudine."),
  p(3, "VERBO", "Campa cavallo che l'erba", "cresce", "È quello che fanno le piante diventando più alte."),
  p(2, "ALTRO", "Fidarsi è bene, non fidarsi è", "meglio", "Vuol dire più bene, preferibile."),
  p(2, "AGGETTIVO", "Patti chiari amicizia", "lunga", "È il contrario di corta."),
  p(1, "AGGETTIVO", "Anno nuovo vita", "nuova", "È il contrario di vecchia."),
  p(3, "NOME", "Aprile, ogni goccia un", "barile", "È un grande contenitore di legno."),
  p(3, "VERBO", "Chi tardi arriva male", "alloggia", "Vuol dire trovare un posto per dormire."),
  p(3, "AGGETTIVO", "Ogni lasciata è", "persa", "Vuol dire che non si recupera più."),
  p(1, "NOME", "L'unione fa la", "forza", "È il contrario di debolezza."),
  p(2, "NOME", "La notte porta", "consiglio", "È un suggerimento su cosa fare."),
  p(3, "NOME", "Tanto va la gatta al lardo che ci lascia lo", "zampino", "È una piccola zampa."),
  p(2, "VERBO", "Chi rompe", "paga", "Vuol dire dare i soldi per qualcosa."),
  p(1, "NOME", "Una rondine non fa", "primavera", "È la stagione dei fiori."),
  p(2, "NOME", "Tempo al", "tempo", "Passa con i giorni e con le ore."),
  p(3, "VERBO", "Chi non risica non", "rosica", "Fa rima con la parola prima."),
  p(1, "AGGETTIVO", "Le bugie hanno le gambe", "corte", "È il contrario di lunghe."),
  p(2, "VERBO", "Dimmi con chi vai e ti dirò chi", "sei", "È una forma del verbo essere."),
  p(3, "NOME", "Ogni simile ama il suo", "simile", "Chi è uguale o somiglia a noi."),
  p(2, "AGGETTIVO", "Il silenzio è", "d'oro", "È fatto del metallo più prezioso."),
  p(2, "AGGETTIVO", "Batti il ferro finché è", "caldo", "È il contrario di freddo."),
  p(2, "VERBO", "Non svegliare il can che", "dorme", "È quello che si fa di notte nel letto."),
  p(3, "VERBO", "Al cuor non si", "comanda", "Vuol dire dare ordini."),
  p(3, "VERBO", "Chi la dura la", "vince", "È il contrario di perde."),
  p(3, "NOME", "Ad ogni uccello il suo", "nido", "È la casetta degli uccelli, fatta di rametti."),
  p(1, "AGGETTIVO", "Piove sul", "bagnato", "È il contrario di asciutto."),
  p(3, "ALTRO", "Acqua passata non macina", "più", "Indica che una cosa non succede ancora."),
  p(3, "NOME", "Ogni medaglia ha il suo", "rovescio", "È il lato dietro di una moneta."),
  p(2, "VERBO", "Volere è", "potere", "Vuol dire essere capaci di fare qualcosa."),
  p(2, "VERBO", "Le parole volano, gli scritti", "restano", "Vuol dire rimanere, non andare via."),
  p(3, "NOME", "Cielo a pecorelle acqua a", "catinelle", "Sono grandi bacinelle piene d'acqua."),
  p(2, "VERBO", "Se son rose", "fioriranno", "È quello che fanno le piante in primavera."),
  p(1, "NOME", "Lontano dagli occhi lontano dal", "cuore", "Batte nel petto."),
  p(2, "VERBO", "Non è tutto oro quel che", "luccica", "Vuol dire brillare, splendere."),
  p(3, "VERBO", "Chi più spende meno", "spende", "È la stessa parola che c'è già nel proverbio."),
  p(3, "NOME", "Prendere due piccioni con una", "fava", "È un legume verde, simile al pisello."),
  p(2, "VERBO", "Tra i due litiganti il terzo", "gode", "Vuol dire trarre vantaggio."),
  p(3, "NOME", "Ognuno tira l'acqua al suo", "mulino", "Macina il grano con la forza dell'acqua."),
  p(3, "NOME", "Mal comune mezzo", "gaudio", "Vuol dire gioia, contentezza."),
  p(2, "NOME", "A buon intenditor poche", "parole", "Si usano per parlare e scrivere."),
  p(1, "NOME", "Casa dolce", "casa", "È il posto dove abiti."),
  p(2, "AGGETTIVO", "Meglio soli che male", "accompagnati", "Vuol dire stare in compagnia."),
];
