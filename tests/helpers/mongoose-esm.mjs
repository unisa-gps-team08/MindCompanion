import mongoose from "mongoose";

// Mongoose è CommonJS: in ESM nativo Node non ricava export con nome come `models`, che i
// model di src/ importano (in Next.js li risolve il bundler). Questo modulo li riespone
// partendo dalla stessa istanza; l'hook di risoluzione-ts.mjs lo usa solo per i file .ts.
export default mongoose;
export const {
  Error,
  Schema,
  Types,
  connection,
  isValidObjectId,
  model,
  models,
  startSession,
} = mongoose;
