"use client";

import { PlayIcon, RotateCcwIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avviso } from "@/components/Avviso";
import { Button } from "@/components/ui/button";
import {
  chiamaApiSessione,
  salvaHandoffSessione,
  type RispostaAvvioSessione,
} from "@/lib/sessioneStimolazione";

type AvviaSessioneButtonProps = {
  modalita: "nuova" | "ripresa";
  onStatoCambiato?: () => void;
};

type StatoAvviso =
  | { tipo: "errore"; testo: string; riprovabile: boolean }
  | { tipo: "ripristino"; testo: string }
  | null;

// Boundary AvviaSessioneButton (SD_UC_PZ_1 Modulo 1): avvia o riprende la sessione in 1 tocco (RNF_USA_2).
export function AvviaSessioneButton({
  modalita,
  onStatoCambiato,
}: AvviaSessioneButtonProps) {
  const router = useRouter();
  const [inCorso, setInCorso] = useState(false);
  const [avviso, setAvviso] = useState<StatoAvviso>(null);
  const etichetta =
    modalita === "ripresa" ? "Riprendi sessione" : "Inizia sessione";

  useEffect(() => {
    function allaDisconnessione() {
      setAvviso((precedente) =>
        precedente?.tipo === "errore" || inCorso
          ? {
              tipo: "errore",
              testo: "Connessione interrotta, sessione non ancora pronta.",
              riprovabile: true,
            }
          : precedente,
      );
    }

    function alRipristino() {
      setAvviso((precedente) =>
        precedente
          ? {
              tipo: "ripristino",
              testo: `Connessione ristabilita: premi nuovamente ${etichetta}.`,
            }
          : null,
      );
    }

    window.addEventListener("offline", allaDisconnessione);
    window.addEventListener("online", alRipristino);
    return () => {
      window.removeEventListener("offline", allaDisconnessione);
      window.removeEventListener("online", alRipristino);
    };
  }, [etichetta, inCorso]);

  useEffect(() => {
    // Con cacheComponents Next conserva la home nascosta mentre il paziente è negli
    // esercizi: tornando con "Conferma uscita" (UC_PZ_1, 5.a4) il pulsante deve essere
    // di nuovo utilizzabile, quindi lo si riporta allo stato iniziale quando si esce.
    return () => {
      setInCorso(false);
      setAvviso(null);
    };
  }, []);

  async function avviaSessione() {
    if (inCorso) return;
    setInCorso(true);
    setAvviso(null);

    const esito = await chiamaApiSessione<RispostaAvvioSessione>(
      "/api/patient/sessions",
      {
        errorePredefinito:
          "Non è stato possibile preparare gli esercizi. Riprova tra poco.",
      },
    );

    if (esito.stato === "non_autenticato") {
      router.replace("/login");
      return;
    }

    if (esito.stato === "ok") {
      salvaHandoffSessione(esito.dati);
      router.push("/paziente/esercizi");
      return;
    }

    if (esito.stato === "errore") {
      if (esito.bloccante) onStatoCambiato?.();
      setAvviso({
        tipo: "errore",
        testo: esito.messaggio,
        riprovabile: !esito.bloccante,
      });
      setInCorso(false);
      return;
    }

    setAvviso({
      tipo: "errore",
      testo: "Connessione interrotta, sessione non ancora pronta.",
      riprovabile: true,
    });
    setInCorso(false);
  }

  return (
    <div className="flex flex-col items-stretch gap-4 sm:items-start">
      <Button
        type="button"
        onClick={() => void avviaSessione()}
        disabled={inCorso}
        className="h-auto min-h-14 w-full gap-3 rounded-xl px-8 py-3.5 text-xl font-semibold shadow-sm sm:w-auto"
      >
        <PlayIcon aria-hidden="true" className="size-6" />
        {inCorso ? "Preparazione esercizi…" : etichetta}
      </Button>

      {avviso && (
        <Avviso
          tipo={avviso.tipo === "ripristino" ? "informazione" : "errore"}
          className="w-full text-lg text-foreground"
          azione={
            avviso.tipo === "errore" && avviso.riprovabile ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => void avviaSessione()}
                disabled={inCorso}
                className="h-12 gap-2 px-5 text-lg font-semibold text-foreground"
              >
                <RotateCcwIcon aria-hidden="true" className="size-5" />
                Riprova
              </Button>
            ) : undefined
          }
        >
          {avviso.testo}
        </Avviso>
      )}
    </div>
  );
}
