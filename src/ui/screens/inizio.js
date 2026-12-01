import { el, schermata, avviso, bottone, formattaData } from '../dom.js';
import { scheda, azioni, AVVISO_FASE } from '../components/comuni.js';
import { leggiCalibrazione } from '../calibrazione-dati.js';
import { puoSomministrare } from '../../domain/sessione/accesso.js';
import { riepilogoInvio } from '../../domain/sessione/invio.js';

export async function schermataInizio(app) {
  const calibrazione = leggiCalibrazione();
  const inAttesa = await app.archivio.daInviare();
  if (app.schermata !== 'inizio') return;
  const vai = (nome, ...a) => () => app.vai(nome, ...a);
  const somministra = puoSomministrare(app.operatore.ruolo);
  const invio = riepilogoInvio(inAttesa, { conServer: Boolean(app.remoto), inLinea: navigator.onLine });
  schermata(
    'Batteria ADHD/DSA',
    el('p', { class: 'stato' }, `${app.operatore.nome} · ${app.operatore.ruolo} · ${invio.titolo}`),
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
        scheda('Batteria', 'Più compiti di seguito, con il partecipante o in prova libera. Si può mettere in pausa e riprendere.', bottone('Avvia batteria', () => { app.modoBatteria = 'partecipante'; app.vai('batteria'); })),
        scheda('Compiti singoli', 'Un compito alla volta, con il partecipante o in prova libera.', bottone('Apri i compiti', vai('elenco', 'protocollo'))),
        scheda('Partecipanti', 'Creare un codice o modificarne i dati.', bottone('Apri', vai('partecipanti'))),
      ),
    el('p', {}, calibrazione ? `Schermo calibrato il ${formattaData(calibrazione.quando)}.` : ''),
    azioni(
      bottone('Calibra lo schermo', vai('calibrazione'), 'secondario'),
      bottone('Dati e invio', vai('dati'), 'secondario'),
      bottone('Esci', () => app.esci(), 'secondario'),
    ),
  );
}
