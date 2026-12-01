// Dati chiesti una sola volta per incontro: età, dati di oggi e conferma.
import { el, campo, menu } from '../dom.js';
import { DATI_SEDUTA, controllaDatiSeduta } from '../../domain/sessione/partecipante.js';
import { CONFIG } from '../../config.js';
import { leggiCalibrazione } from '../calibrazione-dati.js';

export function moduloIncontro(app, libera) {
  const anni = el('input', { type: 'number', inputmode: 'numeric', value: String(app.ultimaEta?.[0] ?? 10) });
  const mesi = el('input', { type: 'number', inputmode: 'numeric', min: '0', max: '11', value: String(app.ultimaEta?.[1] ?? 0) });
  const datiSeduta = libera
    ? []
    : DATI_SEDUTA.map((d) => [d, d.opzioni ? menu(d.opzioni) : el('input', { type: 'text', maxlength: '5' })]);
  const conferma = el('input', { type: 'checkbox' });
  const testo =
    CONFIG.fase === 'studio'
      ? 'Confermo: consenso e assenso raccolti secondo il protocollo approvato'
      : 'Confermo: è una prova tecnica o con dati inventati, senza partecipanti reali';
  const contenitore = el(
    'div',
    {},
    el('p', {}, 'Dati di questo incontro (si inseriscono una volta). Controllare l’età.'),
    el('div', { class: 'modulo' }, campo(libera ? 'Età da simulare: anni' : 'Età: anni', anni), campo('e mesi', mesi)),
    ...(libera
      ? []
      : [
          el('div', { class: 'modulo' }, ...datiSeduta.map(([d, c]) => campo(`${d.nome} (facoltativo)`, c))),
          el('label', { class: 'spunta' }, conferma, testo),
        ]),
  );
  const leggi = () => {
    const diOggi = Object.fromEntries(datiSeduta.map(([d, c]) => [d.id, c.value.trim()]));
    const errori = libera ? [] : controllaDatiSeduta(diOggi);
    if (!libera && !conferma.checked) errori.push('Spuntare la conferma.');
    if (!libera && CONFIG.fase === 'studio' && !leggiCalibrazione()) errori.push('Calibrare lo schermo.');
    return { anni: Number(anni.value), mesi: Number(mesi.value), diOggi, errori };
  };
  return { contenitore, leggi };
}
