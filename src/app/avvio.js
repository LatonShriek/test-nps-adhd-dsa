// Accesso dell'operatore e avvio dell'app.
import { CONFIG, configurato } from '../config.js';
import { apriIdb } from '../data/adapters/idb.js';
import { apriMemoria } from '../data/adapters/memoria.js';
import { profiloValido, offlineConsentito } from '../domain/sessione/accesso.js';
import { schermataAccesso } from '../ui/screens/accesso.js';
import { creaApplicazione } from './applicazione.js';

const CHIAVE = 'nps-operatore';
const leggi = () => {
  try {
    return JSON.parse(localStorage.getItem(CHIAVE) ?? 'null');
  } catch {
    return null;
  }
};
const ricorda = (v) => (v ? localStorage.setItem(CHIAVE, JSON.stringify(v)) : localStorage.removeItem(CHIAVE));

export async function avvia() {
  const adattatore = await apriIdb().catch(() => apriMemoria());
  let remoto = null;
  if (configurato()) {
    const { creaRemoto } = await import('../data/adapters/supabase.js');
    remoto = creaRemoto(CONFIG.supabaseUrl, CONFIG.supabaseChiave);
  }

  const esci = async () => {
    const operatore = leggi();
    if (operatore) {
      const rimasti = (await adattatore.tutti('sedute')).filter((s) => s.operatoreId === operatore.id && !s.inviato).length;
      if (rimasti && !confirm(`${rimasti} prove non sono ancora sul server. Restano su questo tablet e si invieranno al prossimo accesso con lo stesso account. Uscire?`)) return;
    }
    ricorda(null);
    await remoto?.esci().catch(() => {});
    location.reload();
  };

  const apri = async (memoria) => {
    const app = await creaApplicazione({
      adattatore,
      remoto,
      esci,
      operatore: { id: memoria.id, nome: memoria.profilo.nome || memoria.email, ruolo: memoria.profilo.ruolo },
    });
    app.vai('inizio');
    app.sincronizza().then(() => app.schermata === 'inizio' && app.vai('inizio'));
  };

  // Verifica l'account sul server e aggiorna la copia usata senza rete.
  const verifica = async (utente) => {
    const profilo = await remoto.profilo(utente.id);
    if (!profiloValido(profilo)) {
      ricorda(null);
      await remoto.esci().catch(() => {});
      throw new Error('Account non attivo. Chiedere all’amministratore di attivarlo.');
    }
    const memoria = { id: utente.id, email: utente.email, profilo, verificatoIl: Date.now() };
    ricorda(memoria);
    return memoria;
  };

  const mostraAccesso = (messaggio = '') =>
    schermataAccesso({
      configurato: Boolean(remoto),
      messaggio,
      entra: async (email, password) => {
        if (!navigator.onLine) throw new Error('Per accedere serve la rete.');
        await apri(await verifica(await remoto.accedi(email, password)));
      },
    });

  if (CONFIG.senzaServer) {
    // Solo sviluppo sul computer (npm run dev).
    return apri({ id: 'sviluppo', email: 'sviluppo', profilo: { nome: 'Sviluppo', ruolo: 'esaminatore', attivo: true } });
  }
  const memoria = leggi();
  if (!remoto || !memoria) return mostraAccesso();
  const offline = () =>
    offlineConsentito(memoria, memoria.id, Date.now(), CONFIG.giorniOffline)
      ? apri(memoria)
      : mostraAccesso('Serve un nuovo accesso con la rete.');
  if (!navigator.onLine) return offline();
  let utente;
  try {
    utente = await remoto.utente();
    if (!utente) return navigator.onLine ? mostraAccesso('Sessione scaduta: accedere di nuovo.') : offline();
    return await apri(await verifica(utente));
  } catch (e) {
    if (/non attivo/.test(e.message)) return mostraAccesso(e.message);
    return offline();
  }
}
