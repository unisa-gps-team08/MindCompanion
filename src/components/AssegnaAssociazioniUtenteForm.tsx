"use client";

import { useEffect, useState } from "react";
import { CampiSelezioneAssociazione } from "@/components/CampiSelezioneAssociazione";
import {
  ETICHETTE_RUOLO,
  RiepilogoAssociazioniPaziente,
  type PazienteConAssociazioni,
  type RuoloAssociabile,
  type UtenteAnagrafico,
} from "@/components/RiepilogoAssociazioniPaziente";
import { Button } from "@/components/ui/button";

type DatiElenco = {
  pazienti: PazienteConAssociazioni[];
  utenti: UtenteAnagrafico[];
};

type RispostaApi = {
  errore?: string;
  messaggio?: string;
};

type EsitoOperazione = {
  errore: boolean;
  testo: string;
};

export function AssegnaAssociazioniUtenteForm() {
  const [ruolo, setRuolo] = useState<RuoloAssociabile>("MEDICO");
  const [pazienteId, setPazienteId] = useState("");
  const [utenteId, setUtenteId] = useState("");
  const [dati, setDati] = useState<DatiElenco>({ pazienti: [], utenti: [] });
  const [caricamento, setCaricamento] = useState(true);
  const [invio, setInvio] = useState(false);
  const [esito, setEsito] = useState<EsitoOperazione | null>(null);
  const [richiestaRicarica, setRichiestaRicarica] = useState(0);

  useEffect(() => {
    let annullato = false;

    fetch(`/api/admin/associazioni?ruolo=${ruolo}`, { cache: "no-store" })
      .then(async (risposta) => {
        const risultato = (await risposta.json()) as DatiElenco & RispostaApi;
        if (!risposta.ok) {
          throw new Error(
            risultato.errore ?? "Impossibile caricare gli utenti.",
          );
        }
        return risultato;
      })
      .then((risultato) => {
        if (annullato) return;
        setDati(risultato);
        setPazienteId((precedente) =>
          risultato.pazienti.some((paziente) => paziente.id === precedente)
            ? precedente
            : (risultato.pazienti[0]?.id ?? ""),
        );
        setUtenteId("");
      })
      .catch((errore: unknown) => {
        if (annullato) return;
        setEsito({
          errore: true,
          testo:
            errore instanceof Error
              ? errore.message
              : "Errore durante il caricamento.",
        });
      })
      .finally(() => {
        if (!annullato) setCaricamento(false);
      });

    return () => {
      annullato = true;
    };
  }, [ruolo, richiestaRicarica]);

  const pazienteSelezionato = dati.pazienti.find(
    (paziente) => paziente.id === pazienteId,
  );

  function gestisciCambioPaziente(id: string) {
    setPazienteId(id);
    setUtenteId("");
    setEsito(null);
  }

  function gestisciCambioRuolo(nuovoRuolo: RuoloAssociabile) {
    setCaricamento(true);
    setRuolo(nuovoRuolo);
    setEsito(null);
  }

  async function associa() {
    setEsito(null);
    setInvio(true);

    try {
      const risposta = await fetch("/api/admin/associazioni", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pazienteId, utenteId, ruolo }),
      });

      const risultato = (await risposta.json()) as RispostaApi;
      if (!risposta.ok) {
        throw new Error(risultato.errore ?? "Associazione non riuscita.");
      }

      setEsito({
        errore: false,
        testo: risultato.messaggio ?? "Associazione creata.",
      });
      setCaricamento(true);
      setRichiestaRicarica((precedente) => precedente + 1);
    } catch (errore: unknown) {
      setEsito({
        errore: true,
        testo:
          errore instanceof Error
            ? errore.message
            : "Errore durante l'associazione.",
      });
    } finally {
      setInvio(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <CampiSelezioneAssociazione
        pazienti={dati.pazienti}
        utenti={dati.utenti}
        pazienteId={pazienteId}
        ruolo={ruolo}
        utenteId={utenteId}
        caricamento={caricamento}
        onCambiaPaziente={gestisciCambioPaziente}
        onCambiaRuolo={gestisciCambioRuolo}
        onCambiaUtente={setUtenteId}
      />

      {pazienteSelezionato && (
        <RiepilogoAssociazioniPaziente
          paziente={pazienteSelezionato}
          ruoloSelezionato={ruolo}
        />
      )}

      {dati.utenti.length === 0 && !caricamento && (
        <p role="status">
          Nessun utente registrato con ruolo{" "}
          {ETICHETTE_RUOLO[ruolo].toLowerCase()}.
        </p>
      )}

      {esito && (
        <p
          role={esito.errore ? "alert" : "status"}
          className={esito.errore ? "text-red-700" : "text-green-700"}
        >
          {esito.testo}
        </p>
      )}

      <div>
        <Button
          type="button"
          size="lg"
          disabled={
            caricamento ||
            invio ||
            !pazienteId ||
            !utenteId ||
            dati.utenti.length === 0
          }
          onClick={associa}
        >
          {invio ? "Associazione in corso…" : "Associa"}
        </Button>
      </div>
    </div>
  );
}
