// Invio al server di ciò che è rimasto sul tablet. Un solo invio alla volta; gli errori restano visibili.
export function creaSincronizzatore(archivio, remoto, inLinea = () => navigator.onLine) {
  let inCorso = null;
  let ancora = false;
  async function giro(esito) {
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
  }
  async function giri() {
    const esito = { inviati: 0, errori: [], rimasti: 0 };
    // Ciò che viene salvato mentre un invio è in corso parte con un secondo giro.
    do {
      ancora = false;
      await giro(esito);
    } while (ancora);
    esito.rimasti = (await archivio.daInviare()).length;
    return esito;
  }
  return {
    sincronizza() {
      if (inCorso) ancora = true;
      else inCorso = giri().finally(() => (inCorso = null));
      return inCorso;
    },
  };
}
