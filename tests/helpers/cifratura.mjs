import assert from "node:assert/strict";

// Prefisso che il servizio di crittografia (src/db/crittografia.ts) mette sui valori cifrati.
const PREFISSO_CIFRATO = "enc:v1:";
// Un testo più corto può comparire per caso nel Base64 casuale del valore cifrato (es. "No").
const LUNGHEZZA_MINIMA_RICERCA = 8;

// Legge un campo anche annidato ("pasti.alimenti"): sugli array raccoglie i valori di ogni elemento.
function leggiCampo(valore, parti) {
  if (parti.length === 0) return [valore];
  if (Array.isArray(valore)) return valore.flatMap((elemento) => leggiCampo(elemento, parti));
  if (valore == null || typeof valore !== "object") return [];
  return leggiCampo(valore[parti[0]], parti.slice(1));
}

/**
 * RNF_FUN_4: dato il documento grezzo letto da MongoDB (senza getter dei model) e il valore in
 * chiaro inserito, verifica che il campo esista, che ogni valore salvato sia cifrato e diverso dal
 * valore in chiaro e che non lo contenga (solo per testi abbastanza lunghi da non comparire per caso).
 */
export function verificaCampoCifrato(documentoGrezzo, campo, valoreInChiaro) {
  assert.ok(documentoGrezzo, "Documento non trovato nel database");
  const salvati = leggiCampo(documentoGrezzo, campo.split("."))
    .flat(Infinity)
    .filter((valore) => valore != null);
  assert.ok(salvati.length > 0, `Il campo ${campo} non è presente nel documento`);

  const inChiaro = [valoreInChiaro].flat(Infinity).map(String);
  for (const salvato of salvati) {
    const testo = String(salvato);
    assert.ok(testo.startsWith(PREFISSO_CIFRATO), `Il campo ${campo} non è cifrato`);
    for (const valore of inChiaro) {
      assert.notEqual(testo, valore, `Il campo ${campo} è salvato in chiaro`);
      if (valore.length < LUNGHEZZA_MINIMA_RICERCA) continue;
      assert.equal(
        testo.includes(valore),
        false,
        `Il campo ${campo} contiene in chiaro il valore "${valore}"`,
      );
    }
  }
}
