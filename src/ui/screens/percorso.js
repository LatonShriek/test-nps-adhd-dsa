// Svolgimento di una batteria: dati dell'incontro, compito successivo, Continua, Pausa, Salta, Termina.
import { el, schermata, avviso, bottone, campo, menu, tabella } from '../dom.js';
import { azioni, indietro, AVVISO_FASE } from '../components/comuni.js';
import { COMPITI } from '../../tasks/registro.js';
import { cifreMancanti } from '../../tasks/a1.js';
import {
  STATI, daFare, prossimo, segna, spostaDaFare, riconcilia, ordineModificato, incontroValido, daRiprendere,
} from '../../domain/sessione/batteria.js';
import { controllaEta } from '../../domain/sessione/preparazione.js';
import { avviaDiBatteria } from '../../app/avvio-batteria.js';
import { moduloIncontro } from '../components/incontro.js';
import { nomeCompito, nomeSessione, archivioBatterie } from './batteria.js';

const oggi = () => new Date().toLocaleDateString('sv'); // aaaa-mm-gg, ora locale

export async function schermataPercorso(app, id) {
  const libera = Boolean(app.batterieLibere.leggi(id));
  const batterie = archivioBatterie(app, libera);
  const salvata = batterie.leggi(id);
  const sedute = libera ? [] : await app.archivio.tutti();
  const partecipanti = libera ? [] : await app.archivio.partecipanti();
  if (app.schermata !== 'percorso') return;
  if (!salvata) {
    schermata('Batteria', avviso('Questa batteria non c’è più (le batterie libere si perdono chiudendo l’app).'), azioni(indietro(app)));
    return;
  }
  const b = riconcilia(salvata, sedute);
  const partecipante = partecipanti.find((p) => p.codice === b.codice);
  const errori = el('p', { class: 'avviso', role: 'alert' });
  errori.hidden = true;
  const mostraErrore = (testo) => {
    errori.hidden = false;
    errori.textContent = testo;
  };
  const cambia = (nuova) => {
    try {
      batterie.salva(nuova);
      app.vai('percorso', id);
    } catch {
      mostraErrore('Il tablet non permette di salvare la batteria.');
    }
  };
  const codiceSuccessivo = prossimo(b);
  const compito = COMPITI.find((c) => c.codice === codiceSuccessivo);
  const incontro = incontroValido(app.incontro, id, oggi()) ? app.incontro : null;
  const modulo = compito && !incontro ? moduloIncontro(app, libera) : null;

  // Compito appena svolto: la copia salvata, per aggiungere attenzione, motivazione e note.
  const fatta = app.appenaFatta?.batteriaId === id ? app.appenaFatta.seduta : null;
  const collega = (comando, chiave) => {
    comando.value = fatta[chiave];
    comando.addEventListener('change', async () => {
      fatta[chiave] = comando.value;
      await app.archivio.salva(fatta);
      app.sincronizza();
    });
    return comando;
  };
  const scala = () => menu([['', '—'], ...['1', '2', '3', '4', '5'].map((v) => [v, v])]);

  async function avvia() {
    const dati = incontro ?? modulo.leggi();
    const problemi = [...(dati.errori ?? []), ...controllaEta(dati.anni, dati.mesi, compito.eta)];
    if (!libera && !partecipante) problemi.push('Partecipante non trovato su questo tablet.');
    if (compito.id === 'a1' && cifreMancanti().length) problemi.push('A1 è bloccato: mancano le registrazioni. Saltarlo.');
    if (problemi.length) return mostraErrore(problemi.join(' '));
    tasto.disabled = true;
    app.incontro = { ...dati, errori: [], batteriaId: id, giorno: oggi() };
    app.ultimaEta = [dati.anni, dati.mesi];
    app.appenaFatta = null;
    batterie.salva(b);
    await avviaDiBatteria(app, { batterie, batteria: b, compito, incontro: app.incontro, partecipante, libera });
  }
  const etichetta = compito && b.stati[codiceSuccessivo] === STATI.interrotto ? 'Ripeti' : fatta ? 'Continua con' : 'Avvia';
  const tasto = bottone(`${etichetta} ${codiceSuccessivo}`, () => void avvia());
  const termina = () => {
    if (!confirm('Terminare la batteria? I compiti non svolti restano non svolti e non si potrà riprendere.')) return;
    app.incontro = app.appenaFatta = null;
    cambia({ ...b, chiusa: true });
  };

  const comandiRiga = (c) => {
    if (b.chiusa) return '';
    if (b.stati[c] === STATI.saltato)
      return bottone('Rimetti', () => cambia(segna(b, c, STATI.daFare)), 'secondario');
    if (!daFare(b, c)) return '';
    return el(
      'div',
      { class: 'riga-azioni' },
      bottone('↑', () => cambia(spostaDaFare(b, c, -1)), 'secondario'),
      bottone('↓', () => cambia(spostaDaFare(b, c, 1)), 'secondario'),
    );
  };
  const fatti = b.ordine.filter((c) => b.stati[c] === STATI.concluso).length;

  schermata(
    `Batteria · ${b.codice} · ${nomeSessione(b.sessione)}`,
    avviso(libera ? 'Batteria libera: nulla viene salvato o inviato.' : AVVISO_FASE),
    el('p', {}, `Compiti conclusi: ${fatti} di ${b.ordine.length}.${ordineModificato(b) ? ' Ordine cambiato rispetto a quello proposto (registrato).' : ''}`),
    fatta && el('h2', {}, `${fatta.codiceTest}: ${fatta.esito === 'conclusa' ? 'concluso' : 'interrotto'}`),
    fatta && !libera &&
      el('div', { class: 'modulo' },
        campo('Attenzione (1–5)', collega(scala(), 'attenzione')),
        campo('Motivazione (1–5)', collega(scala(), 'motivazione')),
      ),
    fatta && !libera && campo('Note (senza dati identificativi)', collega(el('textarea', { rows: '2' }), 'note')),
    fatta && azioni(bottone('Vedi i risultati', () => app.vai('risultati', fatta), 'secondario')),
    !compito && el('h2', {}, b.chiusa ? 'Batteria terminata' : daRiprendere(b) ? 'Restano solo compiti saltati: usare «Rimetti» oppure terminare.' : 'Tutti i compiti sono conclusi.'),
    compito && el('h2', {}, `Prossimo: ${nomeCompito(codiceSuccessivo)}`),
    modulo?.contenitore,
    incontro && compito &&
      el('p', {}, `Dati di questo incontro già inseriti: età ${incontro.anni} anni e ${incontro.mesi} mesi.`),
    incontro && compito &&
      azioni(bottone('Cambia i dati dell’incontro', () => { app.incontro = null; app.vai('percorso', id); }, 'secondario')),
    errori,
    azioni(
      compito && tasto,
      compito && bottone('Pausa', () => { app.appenaFatta = null; app.vai('inizio'); }, 'secondario'),
      compito && bottone(`Salta ${codiceSuccessivo}`, () => cambia(segna(b, codiceSuccessivo, STATI.saltato)), 'secondario'),
      daRiprendere(b) && bottone('Termina la batteria', termina, 'secondario'),
      !compito && bottone('Torna all’inizio', () => app.vai('inizio')),
      indietro(app),
    ),
    el('h2', {}, 'Compiti'),
    tabella(
      ['', 'Compito', 'Stato', ''],
      b.ordine.map((c, i) => [String(i + 1), nomeCompito(c), b.stati[c], comandiRiga(c)]),
    ),
  );
}
