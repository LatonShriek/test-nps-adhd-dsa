import { el, schermata, avviso, bottone, formattaData } from '../dom.js';
import { scheda, azioni, AVVISO_FASE } from '../components/comuni.js';
import { leggiCalibrazione } from '../calibrazione-dati.js';
import { puoSomministrare } from '../../domain/sessione/accesso.js';

export async function schermataInizio(app) {
  const calibrazione = leggiCalibrazione();
  const inAttesa = (await app.archivio.daInviare()).length;
  if (app.schermata !== 'inizio') return;
  const vai = (nome, ...a) => () => app.vai(nome, ...a);
  const somministra = puoSomministrare(app.operatore.ruolo);
  schermata(
    'Batteria ADHD/DSA',
    el('p', { class: 'stato' }, `${app.operatore.nome} · ${app.operatore.ruolo} · da inviare al server: ${inAttesa}`),
    avviso(AVVISO_FASE),
    !app.archivio.persistente &&
      avviso('Questo browser non permette di salvare: non somministrare prove.'),
    somministra &&
      !calibrazione &&
      avviso('Schermo non calibrato: calibrare prima di qualsiasi prova.'),
    somministra &&
      el(
        'div',
        { class: 'griglia' },
        scheda(
          'Protocollo ADHD/DSA',
          'Sessione A (A1, A2, F4, A4) e sessione B (B1–B5, B4c).',
          bottone('Apri il protocollo', vai('elenco', 'protocollo')),
        ),
        scheda(
          'Memoria di lavoro',
          'Modulo di ricerca: F1A, F1B, F1C, F2, F3, F4.',
          bottone('Apri la memoria di lavoro', vai('elenco', 'ricerca')),
        ),
        scheda('Partecipanti', 'Codici pseudonimi e covariate del protocollo.', bottone('Apri', vai('partecipanti'))),
      ),
    el('p', {}, calibrazione ? `Schermo calibrato il ${formattaData(calibrazione.quando)}.` : ''),
    azioni(
      bottone('Calibra lo schermo', vai('calibrazione'), 'secondario'),
      bottone('Dati e invio al server', vai('dati'), 'secondario'),
      bottone('Esci', () => app.esci(), 'secondario'),
    ),
  );
}
