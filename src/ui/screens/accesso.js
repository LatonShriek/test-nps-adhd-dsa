import { el, mostra, avviso, campo } from '../dom.js';
import { AVVISO_FASE } from '../components/comuni.js';

export function schermataAccesso({ entra, configurato, messaggio = '' }) {
  const email = el('input', { type: 'email', autocomplete: 'username', required: 'required' });
  const password = el('input', { type: 'password', autocomplete: 'current-password', required: 'required' });
  const errore = el('p', { class: 'avviso', role: 'alert' }, messaggio);
  errore.hidden = !messaggio;
  const tasto = el('button', { type: 'submit' }, 'Entra');
  const modulo = el(
    'form',
    {
      onsubmit: async (ev) => {
        ev.preventDefault();
        tasto.disabled = true;
        try {
          await entra(email.value.trim(), password.value);
        } catch (e) {
          errore.hidden = false;
          errore.textContent = e.message;
          tasto.disabled = false;
        }
      },
    },
    el('div', { class: 'modulo' }, campo('Email dell’operatore', email), campo('Password', password)),
    errore,
    tasto,
  );
  mostra(
    el(
      'main',
      { class: 'stretta' },
      el('h1', {}, 'Batteria ADHD/DSA'),
      el('p', {}, 'Accesso riservato agli operatori. Gli account li crea l’amministratore.'),
      avviso(AVVISO_FASE),
      configurato ? modulo : avviso('Il server non è ancora configurato: seguire docs/BACKEND.md.'),
    ),
  );
}
