import { el, bottone } from '../dom.js';
import { CONFIG } from '../../config.js';
import { ORIGINI } from '../../domain/origine.js';

export const scheda = (titolo, testo, ...azioni) =>
  el('div', { class: 'scheda' }, el('strong', {}, titolo), el('p', {}, testo), ...azioni);

export const azioni = (...figli) => el('div', { class: 'azioni' }, ...figli);

// Torna alla schermata precedente, come il tasto Indietro del browser.
export const indietro = (app) => bottone('Indietro', () => app.indietro(), 'secondario');

export const AVVISO_FASE =
  CONFIG.fase === 'studio'
    ? 'Fase di studio. Strumenti sperimentali senza norme: non usarli per decisioni cliniche.'
    : 'Collaudo: solo prove tecniche o dati inventati, nessun partecipante reale. Strumenti non validati e senza norme.';

export const legendaOrigini = () =>
  el(
    'details',
    {},
    el('summary', {}, 'Che cosa significano le etichette di origine'),
    el('ul', {}, ...Object.entries(ORIGINI).map(([k, v]) => el('li', {}, el('strong', {}, `${k}: `), v))),
  );

export const parametro = (p) =>
  el(
    'li',
    {},
    el('strong', {}, `${p.nome}: `),
    p.valore,
    ...p.origine.map((o) => el('span', { class: 'origine', title: ORIGINI[o] ?? o }, o)),
    p.nota ? el('em', {}, ` (${p.nota})`) : null,
  );
