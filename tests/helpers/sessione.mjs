import assert from "node:assert/strict";

// Dati fittizi del seed condiviso (src/db/setup/seed/utenti.json): tutti hanno la stessa password.
export const PASSWORD_SEED = "mindcompanion";

export const UTENTI_SEED = {
  AMMINISTRATORE: { id: "665000000000000000000001", email: "admin@mindcompanion.test" },
  MEDICO: { id: "665000000000000000000002", email: "medico@mindcompanion.test" },
  NUTRIZIONISTA: { id: "665000000000000000000003", email: "nutrizionista@mindcompanion.test" },
  TUTORE: { id: "665000000000000000000004", email: "tutore@mindcompanion.test" },
  // Associato a medico, nutrizionista e tutore del seed, con piano di stimolazione e alimentare.
  PAZIENTE: { id: "665000000000000000000005", email: "paziente@mindcompanion.test" },
};

const TIMEOUT_RICHIESTA_MS = 10_000;

function estraiCookieSessione(risposta) {
  const cookie = risposta.headers
    .getSetCookie()
    .find((valore) => valore.startsWith("sessione="));
  assert.ok(cookie, "La risposta di login non contiene il cookie di sessione");
  return cookie.split(";")[0];
}

/**
 * Client HTTP verso Next.js: riusa il cookie di sessione, se c'è, in ogni richiesta.
 * Un body stringa viene inviato così com'è, per provare anche JSON non validi.
 */
export function creaClient(baseUrl, cookie = null) {
  async function richiesta(metodo, percorso, body) {
    const headers = {};
    if (cookie) headers.Cookie = cookie;
    if (body !== undefined) headers["Content-Type"] = "application/json";
    return fetch(`${baseUrl}${percorso}`, {
      method: metodo,
      headers,
      body: body === undefined || typeof body === "string" ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_RICHIESTA_MS),
    });
  }

  return {
    cookie,
    richiesta,
    get: (percorso) => richiesta("GET", percorso),
    post: (percorso, body) => richiesta("POST", percorso, body),
    put: (percorso, body) => richiesta("PUT", percorso, body),
    patch: (percorso, body) => richiesta("PATCH", percorso, body),
    delete: (percorso) => richiesta("DELETE", percorso),
  };
}

/** Effettua il login con un'e-mail (password del seed) e restituisce il client autenticato. */
export async function accediConEmail(baseUrl, email, password = PASSWORD_SEED) {
  const risposta = await creaClient(baseUrl).post("/api/auth/login", { email, password });
  assert.equal(risposta.status, 200, `Login fallito per ${email}`);
  return creaClient(baseUrl, estraiCookieSessione(risposta));
}

/** Login con l'utente del seed del ruolo indicato (AMMINISTRATORE, MEDICO, ...). */
export async function accedi(baseUrl, ruolo) {
  const utente = UTENTI_SEED[ruolo];
  assert.ok(utente, `Nessun utente del seed per il ruolo ${ruolo}`);
  return accediConEmail(baseUrl, utente.email);
}
