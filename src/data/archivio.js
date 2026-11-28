// Archivio dell'operatore collegato. Ogni salvataggio resta sul tablet e viene segnato "da inviare".
// Su un tablet condiviso ciascun operatore vede solo i propri record.
export function creaArchivio(adattatore, operatoreId, dopoSalvataggio = () => {}) {
  const miei = async (deposito) =>
    (await adattatore.tutti(deposito)).filter((r) => r.operatoreId === operatoreId);

  async function salva(deposito, record) {
    record.operatoreId = operatoreId;
    record.revisione = (record.revisione ?? 0) + 1;
    record.inviato = false;
    record.erroreInvio = '';
    await adattatore.salva(deposito, record);
    dopoSalvataggio(deposito, record);
  }
  return {
    persistente: adattatore.persistente,
    salva: (seduta) => salva('sedute', seduta),
    tutti: () => miei('sedute'),
    salvaPartecipante: (p) => {
      p.id = `${operatoreId}:${p.codice}`;
      return salva('partecipanti', p);
    },
    partecipanti: () => miei('partecipanti'),
    // Dal tablet si toglie solo ciò che il server ha già ricevuto.
    async eliminaInviata(id) {
      const r = await adattatore.leggi('sedute', id);
      if (!r || r.operatoreId !== operatoreId) return false;
      if (!r.inviato) return false;
      await adattatore.elimina('sedute', id);
      return true;
    },
    async daInviare() {
      const [p, s] = await Promise.all([miei('partecipanti'), miei('sedute')]);
      return [...p.map((r) => ['partecipanti', r]), ...s.map((r) => ['sedute', r])].filter(
        ([, r]) => !r.inviato,
      );
    },
    // Segna inviato solo se nel frattempo il record non è cambiato.
    async segnaInvio(deposito, id, revisione, errore = '') {
      const r = await adattatore.leggi(deposito, id);
      if (!r || r.revisione !== revisione) return;
      r.inviato = !errore;
      r.erroreInvio = errore;
      await adattatore.salva(deposito, r);
    },
  };
}
