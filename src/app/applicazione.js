// Stato dell'app e passaggio tra le schermate.
import { CONFIG } from '../config.js';
import { creaArchivio } from '../data/archivio.js';
import { creaBatterie, depositoInMemoria } from '../data/batterie.js';
import { creaSincronizzatore } from '../data/sync.js';
import { leggiCalibrazione } from '../ui/calibrazione-dati.js';
import { misuraFrequenza } from '../lib/frequenza.js';
import { SCHERMATE } from './percorsi.js';
import { creaNavigazione } from './navigazione.js';
import { impostaIndietroInAlto } from '../ui/dom.js';

export async function creaApplicazione({ adattatore, remoto, operatore, esci }) {
  const app = {
    operatore,
    remoto,
    esci,
    occupato: false,
    ultimoInvio: null,
    pxPerMm: () => leggiCalibrazione()?.pxPerMm ?? null,
    async sincronizza() {
      app.ultimoInvio = await app.sincronizzatore.sincronizza();
      // Le schermate che mostrano lo stato dell'invio si aggiornano.
      if (!app.occupato && (app.schermata === 'inizio' || app.schermata === 'dati')) await app.vai(app.schermata);
      return app.ultimoInvio;
    },
    async dispositivo() {
      const c = leggiCalibrazione();
      return {
        userAgent: navigator.userAgent,
        schermo: `${screen.width}x${screen.height}@${devicePixelRatio}`,
        finestra: `${innerWidth}x${innerHeight}`,
        pxPerMm: c?.pxPerMm ?? null,
        rigaMisurataMm: c?.rigaMisurataMm ?? null,
        calibrato: c?.quando ?? null,
        frequenzaHz: await misuraFrequenza(),
        schermoIntero: Boolean(document.fullscreenElement),
        fase: CONFIG.fase,
      };
    },
  };
  const navigazione = creaNavigazione({
    mostra(nome, argomenti) {
      app.schermata = nome;
      return SCHERMATE[nome](app, ...argomenti);
    },
    occupato: () => app.occupato,
    indietroDuranteProva: () => app.alTastoIndietro?.(),
  });
  app.vai = navigazione.vai;
  app.indietro = navigazione.indietro;
  impostaIndietroInAlto(() => (app.schermata && app.schermata !== 'inizio' ? () => app.indietro() : null));
  app.archivio = creaArchivio(adattatore, operatore.id);
  app.batterie = creaBatterie(
    {
      getItem: (k) => localStorage.getItem(k),
      setItem: (k, v) => localStorage.setItem(k, v),
    },
    operatore.id,
  );
  app.batterieLibere = creaBatterie(depositoInMemoria(), operatore.id);
  app.sincronizzatore = creaSincronizzatore(app.archivio, remoto);
  // Le prove rimaste "in corso" (app chiusa a metà) diventano interrotte.
  for (const s of await app.archivio.tutti())
    if (s.esito === 'in corso') await app.archivio.salva({ ...s, esito: 'interrotta' });
  window.addEventListener('online', () => !app.occupato && app.sincronizza());
  return app;
}
