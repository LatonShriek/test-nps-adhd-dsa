import { el, schermata, bottone, campo } from '../dom.js';
import { azioni, indietro } from '../components/comuni.js';
import {
  CARTA_CALIBRAZIONE,
  leggiCalibrazione,
  salvaCalibrazione,
  improntaSchermo,
  righelloValido,
} from '../calibrazione-dati.js';
import { TAVOLA } from '../../domain/corsi-tavola.js';

export function schermataCalibrazione(app) {
  let scala = leggiCalibrazione()?.pxPerMm ?? 5.5;
  const tessera = el('div', { class: 'tessera' }, 'tessera');
  const riga = el('div', { class: 'riga' });
  const stato = el('p', {});
  const cursore = el('input', { type: 'range', min: '3', max: '9', step: '0.01', value: String(scala), 'aria-label': 'Dimensione' });
  const ridisegna = () => {
    tessera.style.width = `${CARTA_CALIBRAZIONE.l * scala}px`;
    tessera.style.height = `${CARTA_CALIBRAZIONE.h * scala}px`;
    riga.style.width = `${100 * scala}px`;
    // La barra dell'esaminatore occupa altri 12 mm sotto l'area del compito.
    const lungo = Math.max(screen.width, screen.height);
    const corto = Math.min(screen.width, screen.height);
    const entra = lungo >= TAVOLA.larghezza * scala && corto >= (TAVOLA.altezza + 12) * scala;
    stato.textContent = entra
      ? `Con questa scala l’area di ${TAVOLA.larghezza} × ${TAVOLA.altezza} mm entra nello schermo in orizzontale.`
      : `Con questa scala l’area di ${TAVOLA.larghezza} × ${TAVOLA.altezza} mm NON entra: le prove saranno segnate come non in misura.`;
  };
  const muovi = (v) => {
    scala = Math.min(9, Math.max(3, v));
    cursore.value = String(scala);
    ridisegna();
  };
  cursore.addEventListener('input', () => muovi(Number(cursore.value)));
  const misura = el('input', { type: 'number', step: '0.5', inputmode: 'decimal' });
  const errore = el('p', { class: 'avviso', role: 'alert' });
  errore.hidden = true;
  const conferma = () => {
    const mm = Number(misura.value);
    if (!righelloValido(mm)) {
      errore.hidden = false;
      errore.textContent = 'La linea deve misurare tra 99 e 101 mm. Correggere la regolazione e misurare di nuovo.';
      return;
    }
    salvaCalibrazione({ pxPerMm: scala, rigaMisurataMm: mm, impronta: improntaSchermo(), quando: new Date().toISOString() });
    app.vai('inizio');
  };
  ridisegna();
  schermata(
    'Calibrazione dello schermo',
    el('p', {}, '1. Appoggiare una tessera formato carta (per esempio bancomat; non fotografarla) e regolare finché il rettangolo ha le stesse dimensioni.'),
    tessera,
    el('div', { class: 'regola' }, bottone('−', () => muovi(scala - 0.02), 'secondario'), cursore, bottone('+', () => muovi(scala + 0.02), 'secondario')),
    el('p', {}, '2. Misurare con un righello la linea qui sotto e scrivere il valore in millimetri.'),
    riga,
    campo('Lunghezza misurata (mm)', misura),
    errore,
    stato,
    azioni(bottone('Conferma', conferma), indietro(app)),
  );
}
