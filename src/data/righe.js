// Traduzione tra i record del tablet e le righe delle tabelle (supabase/schema.sql).
const senzaStatoLocale = ({ inviato, erroreInvio, ...resto }) => resto;

export function versoServer(deposito, r) {
  const dati = senzaStatoLocale(r);
  if (deposito === 'partecipanti') return { operatore_id: r.operatoreId, codice: r.codice, dati };
  return {
    id: r.id,
    operatore_id: r.operatoreId,
    codice: r.codice,
    test: r.test,
    versione_compito: r.versioneCompito,
    versione_app: r.versioneApp,
    collaudo: r.dimostrazione,
    esito: r.esito,
    creata: r.creata,
    revisione: r.revisione,
    dati,
  };
}
export const daServer = (riga) => ({ ...riga.dati, operatoreId: riga.operatore_id });
