import { el, schermata, avviso, bottone, campo, menu } from '../dom.js';
import { azioni, indietro, AVVISO_FASE } from '../components/comuni.js';
import { trovaCompito } from '../../tasks/registro.js';
import { controllaEta, leggiImpostazioni, nuovaSeduta } from '../../domain/sessione/preparazione.js';
import { conduci } from '../../app/conduttore.js';
import { DATI_SEDUTA, controllaDatiSeduta, datiSedutaMancanti } from '../../domain/sessione/partecipante.js';
import { CONFIG } from '../../config.js';
import { leggiCalibrazione } from '../calibrazione-dati.js';

const MODI = [
  ['tocco', 'Il partecipante tocca'],
  ['voce', 'Risponde a voce, tocca l’esaminatore'],
  ['sensore', 'Sensore con scansione (Spazio o Invio)'],
];

export function moduloImpostazioni(compito, anni) {
  const contenitore = el('div', { class: 'modulo' });
  let definizioni = [];
  let comandi = [];
  const ridisegna = () => {
    definizioni = compito.campi(Number(anni.value));
    comandi = definizioni.map((d) => {
      if (!d.opzioni) return el('input', { type: 'text', inputmode: 'decimal', value: String(d.valore) });
      const m = menu(d.opzioni.map((o) => [o, o]));
      m.value = String(d.valore);
      return m;
    });
    contenitore.replaceChildren(
      ...definizioni.map((d, i) => campo(`${d.nome} [${d.origine.join(', ')}]`, comandi[i])),
    );
  };
  anni.addEventListener('change', ridisegna);
  ridisegna();
  return { contenitore, leggi: () => leggiImpostazioni(definizioni, comandi.map((c) => c.value)) };
}

export async function schermataPreparazione(app, id) {
  const compito = trovaCompito(id);
  const partecipanti = await app.archivio.partecipanti();
  if (app.schermata !== 'preparazione') return; // l’utente è già andato altrove
  const codice = el('select', {}, ...partecipanti.map((p) => el('option', { value: p.codice }, p.codice)));
  codice.value = app.ultimoCodice ?? partecipanti[0]?.codice ?? '';
  const anni = el('input', { type: 'number', inputmode: 'numeric', value: String(app.ultimaEta?.[0] ?? 10) });
  const mesi = el('input', { type: 'number', inputmode: 'numeric', min: '0', max: '11', value: String(app.ultimaEta?.[1] ?? 0) });
  const modo = menu(MODI);
  const scansione = el('input', { type: 'number', inputmode: 'numeric', min: '500', step: '100', value: '1500' });
  const impostazioni = moduloImpostazioni(compito, anni);
  const conferma = el('input', { type: 'checkbox' });
  const datiSeduta = DATI_SEDUTA.map((d) => [d, d.opzioni ? menu(d.opzioni) : el('input', { type: 'text', maxlength: '5' })]);
  const testoConferma =
    CONFIG.fase === 'studio'
      ? 'Confermo: consenso e assenso raccolti secondo il protocollo approvato'
      : 'Confermo: è una prova tecnica o con dati inventati, senza partecipanti reali';
  const errori = el('p', { class: 'avviso', role: 'alert' });
  errori.hidden = true;

  async function avvia() {
    const scelta = partecipanti.find((p) => p.codice === codice.value);
    const eta = [Number(anni.value), Number(mesi.value)];
    const letto = impostazioni.leggi();
    const problemi = [...controllaEta(...eta, compito.eta), ...letto.errori];
    const diOggi = Object.fromEntries(datiSeduta.map(([d, c]) => [d.id, c.value.trim()]));
    problemi.push(...controllaDatiSeduta(diOggi));
    if (!scelta) problemi.push('Creare prima il partecipante.');
    if (!conferma.checked) problemi.push('Spuntare la conferma.');
    if (CONFIG.fase === 'studio' && !leggiCalibrazione()) problemi.push('Calibrare lo schermo.');
    if (problemi.length) {
      errori.hidden = false;
      errori.textContent = problemi.join(' ');
      return;
    }
    avviaTasto.disabled = true;
    app.ultimoCodice = scelta.codice;
    app.ultimaEta = eta;
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    } catch {
      // Lo schermo intero non è disponibile ovunque.
    }
    await new Promise((r) => setTimeout(r, 400));
    const seduta = nuovaSeduta(compito, {
      id: crypto.randomUUID(),
      versioneApp: CONFIG.versioneApp,
      codice: scelta.codice,
      sesso: scelta.sesso,
      anni: eta[0],
      mesi: eta[1],
      collaudo: CONFIG.fase !== 'studio',
      modoRisposta: compito.risposta === 'libera' ? modo.value : 'tocco',
      config: letto.config,
      modificate: letto.modificate,
      seme: crypto.getRandomValues(new Uint32Array(1))[0],
      creata: new Date().toISOString(),
      // Copia delle covariate al momento della prova.
      extra: { gruppoPartecipante: scelta.gruppo, covariate: { ...scelta.covariate, ...diOggi } },
      dispositivo: await app.dispositivo(),
    });
    const ms = Number(scansione.value) || 1500;
    if (seduta.modoRisposta === 'sensore') seduta.extra.scansione_ms = ms;
    if (CONFIG.fase === 'studio') seduta.segnalazioni.push(...datiSedutaMancanti(diOggi));
    if (!(await conduci(app, compito, seduta, ms))) avviaTasto.disabled = false;
  }
  const avviaTasto = bottone('Avvia', () => void avvia());

  schermata(
    `${compito.codice} · preparazione`,
    avviso(AVVISO_FASE),
    !partecipanti.length && avviso('Nessun partecipante: crearne uno prima.'),
    azioni(
      bottone('Nuovo partecipante', () => app.vai('partecipanti'), 'secondario'),
      bottone('Prova libera, senza partecipante', () => app.vai('libera', id), 'secondario'),
    ),
    el(
      'div',
      { class: 'modulo' },
      campo('Partecipante (codice)', codice),
      campo('Età: anni', anni),
      campo('e mesi', mesi),
      compito.risposta === 'libera' && campo('Modo di risposta (condizioni da validare separatamente)', modo),
      compito.risposta === 'libera' && campo('Scansione del sensore (ms)', scansione),
    ),
    el('h2', {}, 'Dati di oggi (facoltativi)'),
    el('div', { class: 'modulo' }, ...datiSeduta.map(([d, c]) => campo(d.nome, c))),
    el(
      'details',
      {},
      el('summary', {}, 'Impostazioni del compito (le modifiche vengono registrate)'),
      impostazioni.contenitore,
    ),
    el('label', { class: 'spunta' }, conferma, testoConferma),
    errori,
    azioni(avviaTasto, indietro(app)),
  );
}
