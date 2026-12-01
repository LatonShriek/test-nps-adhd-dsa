// Avvio di una batteria: ripresa di quelle aperte oppure scelta di partecipante, compiti e ordine.
import { el, schermata, avviso, bottone, campo, menu, formattaData } from '../dom.js';
import { azioni, indietro, AVVISO_FASE } from '../components/comuni.js';
import { COMPITI } from '../../tasks/registro.js';
import {
  SCELTE_BATTERIA, compitiPossibili, ordineProposto, sposta, nuovaBatteria, prossimo, riconcilia, daRiprendere,
} from '../../domain/sessione/batteria.js';
import { ordine } from '../../domain/sessione/ordine.js';

export const nomeCompito = (codice) => `${codice} · ${COMPITI.find((c) => c.codice === codice)?.nome ?? ''}`;
export const nomeSessione = (s) => SCELTE_BATTERIA.find(([v]) => v === s)?.[1] ?? s;
export const archivioBatterie = (app, libera) => (libera ? app.batterieLibere : app.batterie);

export async function schermataBatteria(app) {
  const libera = app.modoBatteria === 'libera';
  const batterie = archivioBatterie(app, libera);
  const partecipanti = libera ? [] : await app.archivio.partecipanti();
  const sedute = libera ? [] : await app.archivio.tutti();
  if (app.schermata !== 'batteria') return;

  const aperte = batterie.tutte().map((b) => riconcilia(b, sedute)).filter(daRiprendere);
  const codice = el('select', {}, ...partecipanti.map((p) => el('option', { value: p.codice }, p.codice)));
  codice.value = app.ultimoCodice ?? partecipanti[0]?.codice ?? '';
  const sessione = menu(SCELTE_BATTERIA);
  const modo = menu([['partecipante', 'Con un partecipante'], ['libera', 'Prova libera, senza salvare']]);
  modo.value = libera ? 'libera' : 'partecipante';
  modo.addEventListener('change', () => {
    app.modoBatteria = modo.value;
    app.vai('batteria');
  });
  // Stesso numero già usato per questo partecipante, altrimenti il successivo su questo tablet.
  const numeroPer = (c) => {
    const tutte = batterie.tutte();
    return tutte.find((b) => b.codice === c)?.numero ?? new Set(tutte.map((b) => b.codice)).size + 1;
  };
  const numero = el('input', { type: 'number', inputmode: 'numeric', min: '1', value: String(libera ? 1 : numeroPer(codice.value)) });
  const spunte = compitiPossibili().map((c) => [c, el('input', { type: 'checkbox' })]);
  const riquadroScelta = el('div', { class: 'modulo' }, ...spunte.map(([c, s]) => el('label', { class: 'spunta' }, s, nomeCompito(c))));
  const elenco = el('ol', { class: 'ordine-batteria' });
  const nota = el('p', {});
  const errori = el('p', { class: 'avviso', role: 'alert' });
  errori.hidden = true;
  let proposto = [];
  let scelto = [];

  const numeroValido = () => Math.max(1, Math.floor(Number(numero.value)) || 1);
  function disegnaElenco() {
    elenco.replaceChildren(
      ...scelto.map((c, i) => {
        const su = bottone('↑', () => muovi(i, -1), 'secondario');
        const giu = bottone('↓', () => muovi(i, 1), 'secondario');
        su.setAttribute('aria-label', `Sposta prima ${c}`);
        giu.setAttribute('aria-label', `Sposta dopo ${c}`);
        su.disabled = i === 0;
        giu.disabled = i === scelto.length - 1;
        return el('li', {}, el('span', {}, nomeCompito(c)), su, giu);
      }),
    );
    nota.textContent = scelto.join() !== proposto.join() ? 'Ordine cambiato rispetto a quello proposto: sarà registrato.' : '';
  }
  function muovi(i, passo) {
    scelto = sposta(scelto, i, passo);
    disegnaElenco();
  }
  const inizioRotazione = el('p', {});
  function ricalcola() {
    riquadroScelta.hidden = sessione.value !== 'scelta';
    proposto = ordineProposto(sessione.value, numeroValido(), spunte.filter(([, s]) => s.checked).map(([c]) => c));
    scelto = [...proposto];
    inizioRotazione.textContent = `Per il numero ${numeroValido()} la rotazione comincia dalla sessione ${ordine(numeroValido()).sessioni[0]}.`;
    disegnaElenco();
  }
  sessione.addEventListener('change', ricalcola);
  numero.addEventListener('change', ricalcola);
  codice.addEventListener('change', () => {
    numero.value = String(numeroPer(codice.value));
    ricalcola();
  });
  spunte.forEach(([, s]) => s.addEventListener('change', ricalcola));

  function crea() {
    const chi = libera ? 'PROVA-LIBERA' : codice.value;
    const problemi = [];
    if (!chi) problemi.push('Creare prima il partecipante.');
    if (!scelto.length) problemi.push('Scegliere almeno un compito.');
    if (!libera && aperte.some((b) => b.codice === chi && b.sessione === sessione.value))
      problemi.push('Per questo partecipante c’è già una batteria aperta di questo tipo: riprenderla o terminarla.');
    if (!problemi.length) {
      const b = nuovaBatteria({
        id: crypto.randomUUID(), codice: chi, sessione: sessione.value, numero: numeroValido(),
        proposto, scelto, creata: new Date().toISOString(),
      });
      try {
        batterie.salva(b);
        if (!libera) app.ultimoCodice = chi;
        return void app.vai('percorso', b.id);
      } catch {
        problemi.push('Il tablet non permette di salvare la batteria.');
      }
    }
    errori.hidden = false;
    errori.textContent = problemi.join(' ');
  }

  ricalcola();
  schermata(
    'Avvia batteria',
    el('div', { class: 'modulo' }, campo('Come', modo)),
    avviso(libera ? 'Senza partecipante: nulla viene salvato o inviato. Si può riprendere solo finché l’app resta aperta.' : AVVISO_FASE),
    aperte.length && el('h2', {}, 'Batterie da riprendere'),
    ...aperte.map((b) =>
      el(
        'div',
        { class: 'seduta' },
        el('span', {}, `${b.codice} · ${nomeSessione(b.sessione)} · ${formattaData(b.creata)} · ${prossimo(b) ? `prossimo: ${prossimo(b)}` : 'restano compiti saltati'}`),
        bottone('Riprendi', () => app.vai('percorso', b.id)),
      ),
    ),
    el('h2', {}, 'Nuova batteria'),
    !libera && !partecipanti.length && avviso('Nessun partecipante: crearne uno prima (basta il codice).'),
    !libera && azioni(bottone('Nuovo partecipante', () => app.vai('partecipanti'), 'secondario')),
    el(
      'div',
      { class: 'modulo' },
      !libera && campo('Partecipante (codice)', codice),
      campo('Che cosa svolgere', sessione),
      campo('Numero progressivo del partecipante (per la rotazione)', numero),
    ),
    !libera && el('p', {}, 'Il numero proposto conta solo le batterie di questo tablet: nello studio usare il numero assegnato al partecipante.'),
    inizioRotazione,
    riquadroScelta,
    el('h2', {}, 'Ordine'),
    elenco,
    nota,
    errori,
    azioni(bottone('Continua', crea), indietro(app)),
  );
}
