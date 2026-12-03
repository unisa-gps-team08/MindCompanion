export const RUOLI_ASSOCIABILI = ["MEDICO", "NUTRIZIONISTA", "TUTORE"] as const;
export type RuoloAssociabile = (typeof RUOLI_ASSOCIABILI)[number];

export type UtenteAnagrafico = {
  id: string;
  nome: string;
  cognome: string;
  email: string;
  codiceFiscale: string;
  dataNascita: string;
};

export type PazienteConAssociazioni = UtenteAnagrafico & {
  associazioni: {
    medico: string | null;
    medicoNome: string | null;
    nutrizionista: string | null;
    nutrizionistaNome: string | null;
    tutori: string[];
    tutoriNomi: string[];
  };
};

export const ETICHETTE_RUOLO: Record<RuoloAssociabile, string> = {
  MEDICO: "Medico",
  NUTRIZIONISTA: "Nutrizionista",
  TUTORE: "Tutore",
};

export function nomeCompletoUtente(utente: UtenteAnagrafico): string {
  return `${utente.nome} ${utente.cognome}`;
}

type RiepilogoAssociazioniPazienteProps = {
  paziente: PazienteConAssociazioni;
  ruoloSelezionato: RuoloAssociabile;
};

// Riepilogo delle associazioni correnti del paziente e avviso sui vincoli di cardinalità (RF_AD_8).
export function RiepilogoAssociazioniPaziente({
  paziente,
  ruoloSelezionato,
}: RiepilogoAssociazioniPazienteProps) {
  const figuraSingolaGiaPresente =
    ruoloSelezionato === "MEDICO"
      ? paziente.associazioni.medico !== null
      : ruoloSelezionato === "NUTRIZIONISTA"
        ? paziente.associazioni.nutrizionista !== null
        : false;

  return (
    <section className="border p-4">
      <h2 className="font-semibold">
        Associazioni attuali di {nomeCompletoUtente(paziente)}
      </h2>

      <ul className="mt-2 list-disc pl-5 text-sm">
        <li>Medico: {paziente.associazioni.medicoNome ?? "Nessuno"}</li>
        <li>
          Nutrizionista: {paziente.associazioni.nutrizionistaNome ?? "Nessuno"}
        </li>
        <li>
          Tutori:{" "}
          {paziente.associazioni.tutoriNomi.length > 0
            ? paziente.associazioni.tutoriNomi.join(", ")
            : "Nessuno"}
        </li>
      </ul>

      {figuraSingolaGiaPresente && (
        <p className="mt-2 text-sm" role="status">
          È già presente un {ETICHETTE_RUOLO[ruoloSelezionato].toLowerCase()}.
          La nuova associazione sarà rifiutata: per sostituirlo occorre la
          funzione di modifica delle associazioni.
        </p>
      )}
    </section>
  );
}
