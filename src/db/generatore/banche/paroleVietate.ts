// Temi che non devono mai comparire negli esercizi (validatore V5): malattia, morte, lutto,
// ospedale, farmaci, violenza, denaro perso. Prime voci: #88 completa l'elenco.
// Una parola è vietata solo come parola intera, dopo normalizza.

export const PAROLE_VIETATE: readonly string[] = [
  "malattia",
  "malato",
  "malata",
  "morte",
  "morto",
  "morta",
  "morire",
  "lutto",
  "funerale",
  "ospedale",
  "farmaco",
  "farmaci",
  "medicina",
  "violenza",
  "arma",
  "pistola",
  "debito",
  "debiti",
  "rapina",
  "furto",
];
