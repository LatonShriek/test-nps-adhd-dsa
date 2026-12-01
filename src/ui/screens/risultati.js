import { el, schermata, avviso, bottone, campo, menu, tabella, formattaData, scaricaFile } from '../dom.js';
import { azioni, indietro } from '../components/comuni.js';
import { trovaCompito } from '../../tasks/registro.js';
import { csvIndici, csvProve } from '../../data/export/csv.js';
import { formattaValore } from '../../lib/formato.js';

export function schermataRisultati(app, seduta) {
  const compito = trovaCompito(seduta.test);
  if (!compito) {
    schermata(
      `Risultati · ${seduta.codice} · ${seduta.codiceTest}`,
      avviso('Questo compito non fa più parte dell’app: gli indici non si calcolano. Le prove registrate si possono scaricare.'),
      azioni(
        bottone('Scarica prove (CSV)', () => void scaricaFile(`${seduta.test}_${seduta.codice}_prove.csv`, csvProve([seduta]), 'text/csv'), 'secondario'),
        bottone('Torna all’inizio', () => app.vai('inizio')),
        indietro(app),
      ),
    );
    return;
  }
  const esiti = compito.esiti(seduta);
  const collega = (comando, chiave) => {
    comando.value = seduta[chiave];
    comando.addEventListener('change', async () => {
      seduta[chiave] = comando.value;
      await app.archivio.salva(seduta);
      app.sincronizza();
    });
    return comando;
  };
  const libera = Boolean(seduta.extra?.libera);
  const scala = () => menu([['', '—'], ...['1', '2', '3', '4', '5'].map((v) => [v, v])]);
  const valide = seduta.prove.filter((p) => !p.pratica && !p.annullata).length;
  const controlli = [
    ...seduta.segnalazioni,
    ...esiti.avvisi,
    ...(seduta.esito === 'conclusa' ? [] : ['somministrazione non completata']),
  ];
  const scarica = (tipo, genera) => () =>
    void scaricaFile(`${seduta.test}_${seduta.codice}_${tipo}.csv`, genera([seduta]), 'text/csv');
  schermata(
    `Risultati · ${seduta.codice} · ${compito.codice}`,
    avviso('Solo indici grezzi. Nessuna norma e nessuna interpretazione clinica.'),
    libera && avviso('Prova libera: non è salvata né inviata. Per conservare i risultati, scaricali ora.'),
    el(
      'p',
      {},
      `${formattaData(seduta.creata)} · ${seduta.esito} · ${valide} prove valide · risposta: ${seduta.modoRisposta}` +
        (seduta.configModificata.length ? ` · impostazioni modificate: ${seduta.configModificata.join(', ')}` : ''),
    ),
    tabella(
      ['Indice', 'Valore', 'Ruolo'],
      esiti.indici.map((i) => [
        i.nome,
        `${formattaValore(i.valore)}${i.unita && typeof i.valore === 'number' ? ` ${i.unita}` : ''}`,
        i.ruolo ?? '',
      ]),
    ),
    el('h2', {}, 'Controlli'),
    el('ul', {}, ...(controlli.length ? controlli : ['nessuna segnalazione']).map((t) => el('li', {}, t))),
    !libera &&
      el(
        'div',
        { class: 'modulo' },
        campo('Attenzione (1–5)', collega(scala(), 'attenzione')),
        campo('Motivazione (1–5)', collega(scala(), 'motivazione')),
      ),
    !libera && campo('Note (senza dati identificativi)', collega(el('textarea', { rows: '3' }), 'note')),
    azioni(
      bottone('Scarica indici (CSV)', scarica('indici', csvIndici), 'secondario'),
      bottone('Scarica prove (CSV)', scarica('prove', csvProve), 'secondario'),
      seduta.extra?.batteria && app.appenaFatta?.seduta === seduta
        ? bottone('Torna alla batteria', () => app.vai('percorso', seduta.extra.batteria.id))
        : libera
          ? bottone('Altra prova libera', () => app.vai('libere'))
          : bottone('Altra prova', () => app.vai('elenco', compito.gruppo)),
      bottone('Torna all’inizio', () => app.vai('inizio'), 'secondario'),
      indietro(app),
    ),
  );
}
