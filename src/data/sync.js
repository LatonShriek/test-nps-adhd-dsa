// Invio al server di ciò che è rimasto sul tablet. Un solo invio alla volta; gli errori restano visibili.
export function creaSincronizzatore(archivio, remoto, inLinea = () => navigator.onLine) {
  let inCorso = null;
  async function giro() {
    const esito = { inviati: 0, errori: [], rimasti: 0 };
    if (remoto && inLinea()) {
      for (const [deposito, record] of await archivio.daInviare()) {
        try {
          await remoto.invia(deposito, record);
          await archivio.segnaInvio(deposito, record.id, record.revisione);
          esito.inviati++;
        } catch (e) {
          const testo = e?.message ?? String(e);
          await archivio.segnaInvio(deposito, record.id, record.revisione, testo);
          esito.errori.push(`${record.codice}: ${testo}`);
        }
      }
    }
    esito.rimasti = (await archivio.daInviare()).length;
    return esito;
  }
  return {
    sincronizza() {
      inCorso ??= giro().finally(() => (inCorso = null));
      return inCorso;
    },
  };
}
