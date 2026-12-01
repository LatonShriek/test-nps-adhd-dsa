// Conduce una prova: prepara il palco, salva ogni passo, chiude e passa ai risultati.
// Restituisce false se si è tornati indietro: la schermata di partenza è ancora lì.
import { consegnaPerEta } from '../domain/sessione/consegne.js';
import { Palco } from '../ui/palco.js';
import { SedutaTerminata } from '../ui/interruzioni.js';
import { generatoreCasuale } from '../domain/statistica.js';
import { preparaIndietro } from './uscita.js';

// dopo: che cosa fare alla fine al posto di mostrare i risultati (usato dalla batteria).
export async function conduci(app, compito, seduta, scansioneMs = 1500, dopo = null) {
  const hz = Number(seduta.dispositivo.frequenzaHz) || null;
  const palco = new Palco(app.pxPerMm(), seduta.modoRisposta, scansioneMs, hz);
  if (!palco.misureReali) seduta.segnalazioni.push('misure non reali: schermo non calibrato o troppo piccolo');
  seduta.dispositivo.misureReali = palco.misureReali;
  if (!hz) seduta.segnalazioni.push('frequenza dello schermo non misurata: assunti 60 Hz');

  const libera = Boolean(seduta.extra.libera);
  let erroreSegnato = false;
  const salva = async () => {
    if (libera) return; // le prove libere non si salvano e non si inviano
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
  app.occupato = true;
  const chiudi = async () => {
    palco.chiudi();
    // Se si esce a metà, può restare aperta la tavola di A2.
    palco.tavola?.chiudi();
    await schermoAcceso?.release().catch(() => {});
    app.occupato = false;
    app.alTastoIndietro = null;
  };
  // Prima di iniziare si può ancora tornare indietro: non resta nulla di registrato.
  const scelta = await palco.chiedi(`${compito.codice} · ${compito.nome}`, consegnaPerEta(compito, seduta.etaAnni), ['Inizia', 'Indietro']);
  if (scelta === 1) {
    await chiudi();
    return false;
  }
  await salva();
  const indietro = preparaIndietro(palco);
  // Il tasto Indietro del browser o del tablet fa lo stesso di quello sullo schermo.
  app.alTastoIndietro = indietro.premi;
  let motivo = '';
  let uscito = false;
  try {
    const prova = compito.esegui({ s: seduta, p: palco, caso: generatoreCasuale(seduta.seme), salva });
    prova.catch(() => {});
    uscito = await Promise.race([prova.then(() => false), indietro.richiesta.then(() => true)]);
    seduta.esito = uscito ? 'interrotta' : 'conclusa';
  } catch (e) {
    seduta.esito = 'interrotta';
    if (e instanceof SedutaTerminata) uscito = true;
    else {
      motivo = e instanceof Error ? e.message : String(e);
      seduta.segnalazioni.push(`errore del programma: ${motivo}`);
    }
  }
  indietro.togli();
  if (palco.salti) seduta.segnalazioni.push(`${palco.salti} attese con fotogrammi in ritardo`);
  if (uscito) {
    // Quanto registrato resta (tranne nelle prove libere) e si ritrova in «Dati».
    seduta.segnalazioni.push('compito interrotto: uscita prima della fine');
    palco.termina();
    await salva();
    await chiudi();
    if (!libera) app.sincronizza();
    return false;
  }
  await salva();
  await palco.chiedi(
    motivo ? 'La prova si è fermata' : 'Fine',
    motivo ? `Motivo: ${motivo}.` : 'La prova è terminata. Riconsegnare il tablet.',
    [dopo ? 'Esaminatore: continua' : 'Esaminatore: vai ai risultati'],
  );
  await chiudi();
  if (!libera) app.sincronizza();
  if (dopo) dopo();
  else app.vai('risultati', seduta);
  return true;
}
