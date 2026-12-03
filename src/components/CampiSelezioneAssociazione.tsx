import {
  ETICHETTE_RUOLO,
  RUOLI_ASSOCIABILI,
  nomeCompletoUtente,
  type PazienteConAssociazioni,
  type RuoloAssociabile,
  type UtenteAnagrafico,
} from "@/components/RiepilogoAssociazioniPaziente";

type CampiSelezioneAssociazioneProps = {
  pazienti: PazienteConAssociazioni[];
  utenti: UtenteAnagrafico[];
  pazienteId: string;
  ruolo: RuoloAssociabile;
  utenteId: string;
  caricamento: boolean;
  onCambiaPaziente: (id: string) => void;
  onCambiaRuolo: (ruolo: RuoloAssociabile) => void;
  onCambiaUtente: (id: string) => void;
};

// Campi di selezione di paziente, ruolo e figura di supporto da associare (RF_AD_8).
export function CampiSelezioneAssociazione({
  pazienti,
  utenti,
  pazienteId,
  ruolo,
  utenteId,
  caricamento,
  onCambiaPaziente,
  onCambiaRuolo,
  onCambiaUtente,
}: CampiSelezioneAssociazioneProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="flex flex-col gap-1">
        Paziente
        <select
          value={pazienteId}
          onChange={(evento) => onCambiaPaziente(evento.target.value)}
          disabled={caricamento || pazienti.length === 0}
          className="rounded-lg border px-3 py-2"
        >
          {pazienti.length === 0 && (
            <option value="">Nessun paziente registrato</option>
          )}
          {pazienti.map((paziente) => (
            <option key={paziente.id} value={paziente.id}>
              {nomeCompletoUtente(paziente)} — {paziente.codiceFiscale}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1">
        Figura da associare
        <select
          value={ruolo}
          onChange={(evento) =>
            onCambiaRuolo(evento.target.value as RuoloAssociabile)
          }
          className="rounded-lg border px-3 py-2"
        >
          {RUOLI_ASSOCIABILI.map((voce) => (
            <option key={voce} value={voce}>
              {ETICHETTE_RUOLO[voce]}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 sm:col-span-2">
        Utente da associare
        <select
          value={utenteId}
          onChange={(evento) => onCambiaUtente(evento.target.value)}
          disabled={caricamento || utenti.length === 0}
          className="rounded-lg border px-3 py-2"
        >
          <option value="">Seleziona un utente…</option>
          {utenti.map((utente) => (
            <option key={utente.id} value={utente.id}>
              {nomeCompletoUtente(utente)} — {utente.email}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
