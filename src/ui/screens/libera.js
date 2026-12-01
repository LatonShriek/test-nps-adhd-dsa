// Prove libere: un compito alla volta senza partecipante. Nulla viene salvato o inviato.
import { el, schermata, avviso, bottone, campo } from '../dom.js';
import { scheda, azioni, indietro } from '../components/comuni.js';
import { COMPITI, trovaCompito } from '../../tasks/registro.js';
import { cifreMancanti } from '../../tasks/a1.js';
import { controllaEta, nuovaSeduta } from '../../domain/sessione/preparazione.js';
import { conduci } from '../../app/conduttore.js';
import { CONFIG } from '../../config.js';
import { moduloImpostazioni } from './preparazione.js';

export const CODICE_LIBERO = 'PROVA-LIBERA';
const NOTA = 'Prova libera: senza partecipante. Nulla viene salvato sul tablet o inviato al server.';

export function schermataLibere(app) {
  schermata(
    'Prove libere',
    avviso(NOTA),
    azioni(bottone('Batteria libera (più compiti di seguito)', () => app.vai('batteria', 'libera'))),
    el(
      'div',
      { class: 'griglia' },
      ...COMPITI.map((c) => scheda(`${c.codice} · ${c.nome}`, c.misura, bottone('Prova', () => app.vai('libera', c.id)))),
    ),
    azioni(indietro(app)),
  );
}

export function schermataLibera(app, id) {
  const compito = trovaCompito(id);
  const bloccato = id === 'a1' && cifreMancanti().length > 0;
  const anni = el('input', { type: 'number', inputmode: 'numeric', value: String(app.ultimaEta?.[0] ?? 10) });
  const impostazioni = moduloImpostazioni(compito, anni);
  const errori = el('p', { class: 'avviso', role: 'alert' });
  errori.hidden = true;

  async function avvia() {
    const eta = Number(anni.value);
    const letto = impostazioni.leggi();
    const problemi = [...controllaEta(eta, 0, compito.eta), ...letto.errori];
    if (problemi.length) {
      errori.hidden = false;
      errori.textContent = problemi.join(' ');
      return;
    }
    tasto.disabled = true;
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    } catch {
      // Lo schermo intero non è disponibile ovunque.
    }
    await new Promise((r) => setTimeout(r, 400));
    const seduta = nuovaSeduta(compito, {
      id: crypto.randomUUID(),
      versioneApp: CONFIG.versioneApp,
      codice: CODICE_LIBERO,
      sesso: '',
      anni: eta,
      mesi: 0,
      collaudo: true,
      config: letto.config,
      modificate: letto.modificate,
      seme: crypto.getRandomValues(new Uint32Array(1))[0],
      creata: new Date().toISOString(),
      extra: { libera: true },
      dispositivo: await app.dispositivo(),
    });
    // false: si è tornati indietro e questa schermata è di nuovo utilizzabile.
    if (!(await conduci(app, compito, seduta))) tasto.disabled = false;
  }
  const tasto = bottone('Avvia prova libera', () => void avvia());

  schermata(
    `${compito.codice} · prova libera`,
    avviso(NOTA),
    el('p', {}, `${compito.nome}. ${compito.misura}.`),
    bloccato && avviso('A1 è bloccato: mancano le registrazioni delle cifre.'),
    el('div', { class: 'modulo' }, campo('Età da simulare (anni)', anni)),
    el(
      'details',
      {},
      el('summary', {}, 'Impostazioni del compito (per esempio per accorciare la prova)'),
      impostazioni.contenitore,
    ),
    errori,
    azioni(!bloccato && tasto, indietro(app)),
  );
}
