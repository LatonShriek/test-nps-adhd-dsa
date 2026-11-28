// Stato dell'app e passaggio tra le schermate.
import { CONFIG } from '../config.js';
import { creaArchivio } from '../data/archivio.js';
import { creaSincronizzatore } from '../data/sync.js';
import { leggiCalibrazione } from '../ui/calibrazione-dati.js';
import { misuraFrequenza } from '../lib/frequenza.js';
import { SCHERMATE } from './percorsi.js';

export async function creaApplicazione({ adattatore, remoto, operatore, esci }) {
  const app = {
    operatore,
    remoto,
    esci,
    occupato: false,
    ultimoInvio: null,
    pxPerMm: () => leggiCalibrazione()?.pxPerMm ?? null,
    vai(nome, ...argomenti) {
      app.schermata = nome;
      SCHERMATE[nome](app, ...argomenti);
    },
    async sincronizza() {
      app.ultimoInvio = await app.sincronizzatore.sincronizza();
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
  app.archivio = creaArchivio(adattatore, operatore.id);
  app.sincronizzatore = creaSincronizzatore(app.archivio, remoto);
  // Le prove rimaste "in corso" (app chiusa a metà) diventano interrotte.
  for (const s of await app.archivio.tutti())
    if (s.esito === 'in corso') await app.archivio.salva({ ...s, esito: 'interrotta' });
  window.addEventListener('online', () => !app.occupato && app.sincronizza());
  return app;
}
