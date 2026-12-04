"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export type EsitoCaricamentoDati<T> =
  | { fase: "caricamento" }
  | { fase: "non-trovato" }
  | { fase: "errore"; messaggio: string }
  | { fase: "pronto"; dati: T };

type Risultato<T> = { chiave: string; esito: EsitoCaricamentoDati<T> };

/**
 * Carica un endpoint JSON dell'Area Paziente (RF_PZ_2): 401 porta al login, 404 è "non trovato",
 * ogni altro errore diventa un messaggio da mostrare con la possibilità di riprovare.
 */
export function useCaricaDatiPaziente<T>(url: string) {
  const router = useRouter();
  const [tentativo, setTentativo] = useState(0);
  const [risultato, setRisultato] = useState<Risultato<T> | null>(null);
  const chiave = `${url}|${tentativo}`;

  useEffect(() => {
    const controller = new AbortController();

    async function carica() {
      let esito: EsitoCaricamentoDati<T>;
      try {
        const risposta = await fetch(url, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (risposta.status === 401) {
          router.replace("/login");
          return;
        }
        const dati: unknown = await risposta.json().catch(() => null);
        if (risposta.status === 404) {
          esito = { fase: "non-trovato" };
        } else if (!risposta.ok || typeof dati !== "object" || dati === null) {
          esito = {
            fase: "errore",
            messaggio: "Non riesco a caricare i dati. Riprova tra poco.",
          };
        } else {
          esito = { fase: "pronto", dati: dati as T };
        }
      } catch (errore: unknown) {
        if (errore instanceof DOMException && errore.name === "AbortError") {
          return;
        }
        esito = {
          fase: "errore",
          messaggio: "Servizio non raggiungibile. Controlla la connessione.",
        };
      }
      setRisultato({ chiave, esito });
    }

    void carica();
    return () => controller.abort();
  }, [chiave, url, router]);

  const esito: EsitoCaricamentoDati<T> =
    risultato?.chiave === chiave ? risultato.esito : { fase: "caricamento" };
  return { esito, riprova: () => setTentativo((n) => n + 1) };
}
