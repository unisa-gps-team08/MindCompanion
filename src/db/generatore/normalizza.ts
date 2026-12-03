// Confronti tra testi del generatore: opzioni, risposte, chiavi. Tutti passano da normalizza,
// così "Cane", " cane " e "CANE" sono la stessa risposta.

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

/** Trim, spazi multipli ridotti a uno, minuscole, forma Unicode NFC. */
export function normalizza(testo: string): string {
  return testo.trim().replace(/\s+/g, " ").toLowerCase().normalize("NFC");
}

/** Numero di parole del testo normalizzato (RNF_USA_5: quesiti di al massimo 15 parole). */
export function contaParole(testo: string): number {
  const normalizzato = normalizza(testo);
  return normalizzato === "" ? 0 : normalizzato.split(" ").length;
}

// "\" e "|" dentro una parte vengono protetti: così impronta("a|b", "c") e
// impronta("a", "b|c") non producono lo stesso testo da cui calcolare l'hash.
function proteggiSeparatore(parte: string): string {
  return parte.replace(/\\/g, "\\\\").replace(/\|/g, "\\|");
}

/**
 * Impronta FNV-1a a 32 bit, in esadecimale, delle parti normalizzate unite da "|".
 * È la `chiave` di un esercizio: due esercizi con lo stesso contenuto hanno la stessa chiave.
 * Con 32 bit due contenuti diversi possono collidere: il caso è rarissimo e al massimo
 * fa scartare come duplicato un esercizio valido, che viene rigenerato.
 */
export function impronta(...parti: readonly string[]): string {
  const byte = new TextEncoder().encode(
    parti.map((parte) => proteggiSeparatore(normalizza(parte))).join("|"),
  );
  let hash = FNV_OFFSET;
  for (const b of byte) {
    hash ^= b;
    hash = Math.imul(hash, FNV_PRIME);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}
