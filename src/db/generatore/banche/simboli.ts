// Simboli ammessi negli esercizi (validatore V5) e banca di CONTA_SIMBOLI (#89).
// Solo forme geometriche Unicode che Chrome, Firefox, Safari ed Edge mostrano uguali
// (RNF_OPE_1), niente emoji: anche a schermo ingrandito restano ben distinguibili.

/** Un simbolo e, se esiste, la sua forma simile (piena o vuota) usata come trabocchetto. */
export type VoceSimbolo = {
  simbolo: string;
  simile?: string;
};

export const VOCI_SIMBOLI: readonly VoceSimbolo[] = [
  { simbolo: "★", simile: "☆" },
  { simbolo: "☆", simile: "★" },
  { simbolo: "●", simile: "○" },
  { simbolo: "○", simile: "●" },
  { simbolo: "▲", simile: "△" },
  { simbolo: "△", simile: "▲" },
  { simbolo: "■", simile: "□" },
  { simbolo: "□", simile: "■" },
  { simbolo: "◆" },
];

export const SIMBOLI: readonly string[] = VOCI_SIMBOLI.map(
  (voce) => voce.simbolo,
);

/** Segni ammessi nei testi oltre ai simboli: valuta e operazioni dei calcoli quotidiani. */
export const SEGNI_AMMESSI: readonly string[] = [
  "€",
  "+",
  "−",
  "×",
  "=",
  "<",
  ">",
];
