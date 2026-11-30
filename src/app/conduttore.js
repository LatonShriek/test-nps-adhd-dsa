// Conduce una prova: prepara il palco, salva ogni passo, chiude e passa ai risultati.
import { consegnaPerEta } from '../domain/sessione/consegne.js';
import { Palco } from '../ui/palco.js';
import { SedutaTerminata } from '../ui/interruzioni.js';
import { generatoreCasuale } from '../domain/statistica.js';

export async function conduci(app, compito, seduta, scansioneMs = 1500) {
  const hz = Number(seduta.dispositivo.frequenzaHz) || null;
  const palco = new Palco(app.pxPerMm(), seduta.modoRisposta, scansioneMs, hz);
  if (!palco.misureReali) seduta.segnalazioni.push('misure non reali: schermo non calibrato o troppo piccolo');
  seduta.dispositivo.misureReali = palco.misureReali;
  if (!hz) seduta.segnalazioni.push('frequenza dello schermo non misurata: assunti 60 Hz');

  let erroreSegnato = false;
  const salva = async () => {
    try {
      await app.archivio.salva(seduta);
    } catch {
      if (!erroreSegnato) seduta.segnalazioni.push('errore di salvataggio');
      erroreSegnato = true;
    }
  };
  let schermoAcceso = null;
  try {
    schermoAcceso = await navigator.wakeLock.request('screen');
  } catch {
    // Non tutti i browser lo permettono: la prova continua.
  }
  await salva();
  app.occupato = true;
  // Tasto Indietro del browser o del tablet: se c'è una prova in corso apre la pausa dell'esaminatore.
  app.alTastoIndietro = () => palco.inProva && palco.interrompi('tasto Indietro durante la prova');
  let motivo = '';
  try {
    await palco.chiedi(`${compito.codice} · ${compito.nome}`, consegnaPerEta(compito, seduta.etaAnni), ['Inizia']);
    await compito.esegui({ s: seduta, p: palco, caso: generatoreCasuale(seduta.seme), salva });
    seduta.esito = 'conclusa';
  } catch (e) {
    seduta.esito = 'interrotta';
    if (!(e instanceof SedutaTerminata)) {
      motivo = e instanceof Error ? e.message : String(e);
      seduta.segnalazioni.push(`errore del programma: ${motivo}`);
    }
  }
  if (palco.salti) seduta.segnalazioni.push(`${palco.salti} attese con fotogrammi in ritardo`);
  await salva();
  await palco.chiedi(
    motivo ? 'La prova si è fermata' : 'Fine',
    motivo ? `Motivo: ${motivo}.` : 'La prova è terminata. Riconsegnare il tablet.',
    ['Esaminatore: vai ai risultati'],
  );
  palco.chiudi();
  await schermoAcceso?.release().catch(() => {});
  app.occupato = false;
  app.alTastoIndietro = null;
  app.sincronizza();
  app.vai('risultati', seduta);
}
