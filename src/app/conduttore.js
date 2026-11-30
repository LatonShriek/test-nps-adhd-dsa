// Conduce una prova: prepara il palco, salva ogni passo, chiude e passa ai risultati.
import { consegnaPerEta } from '../domain/sessione/consegne.js';
import { Palco } from '../ui/palco.js';
import { SedutaTerminata } from '../ui/interruzioni.js';
import { generatoreCasuale } from '../domain/statistica.js';
import { bottone } from '../ui/dom.js';

// Solo prove libere: tasto «Esci» sempre visibile, anche sopra le finestre tra una parte e l'altra.
function preparaUscita(palco) {
  let esci;
  const richiesta = new Promise((fatto) => (esci = fatto));
  const tasto = bottone('Esci dalla prova', () => esci(true), 'secondario esci-prova');
  document.body.append(tasto);
  document.body.classList.add('prova-libera');
  return {
    richiesta,
    togli() {
      tasto.remove();
      document.body.classList.remove('prova-libera');
    },
  };
}

export async function conduci(app, compito, seduta, scansioneMs = 1500) {
  const hz = Number(seduta.dispositivo.frequenzaHz) || null;
  const palco = new Palco(app.pxPerMm(), seduta.modoRisposta, scansioneMs, hz);
  if (!palco.misureReali) seduta.segnalazioni.push('misure non reali: schermo non calibrato o troppo piccolo');
  seduta.dispositivo.misureReali = palco.misureReali;
  if (!hz) seduta.segnalazioni.push('frequenza dello schermo non misurata: assunti 60 Hz');

  let erroreSegnato = false;
  const libera = Boolean(seduta.extra.libera);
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
  // Tasto Indietro del browser o del tablet: se c'è una prova in corso apre la pausa dell'esaminatore.
  app.alTastoIndietro = () => palco.inProva && palco.interrompi('tasto Indietro durante la prova');
  const chiudi = async () => {
    palco.chiudi();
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
  const uscita = libera ? preparaUscita(palco) : null;
  let motivo = '';
  try {
    const prova = compito.esegui({ s: seduta, p: palco, caso: generatoreCasuale(seduta.seme), salva });
    if (uscita) {
      prova.catch(() => {});
      const uscito = await Promise.race([prova.then(() => false), uscita.richiesta]);
      if (uscito) {
        palco.termina();
        uscita.togli();
        await chiudi();
        document.querySelectorAll('.tavola').forEach((t) => t.remove());
        app.vai('libere');
        return true;
      }
    } else await prova;
    seduta.esito = 'conclusa';
  } catch (e) {
    seduta.esito = 'interrotta';
    if (!(e instanceof SedutaTerminata)) {
      motivo = e instanceof Error ? e.message : String(e);
      seduta.segnalazioni.push(`errore del programma: ${motivo}`);
    }
  }
  uscita?.togli();
  if (palco.salti) seduta.segnalazioni.push(`${palco.salti} attese con fotogrammi in ritardo`);
  await salva();
  await palco.chiedi(
    motivo ? 'La prova si è fermata' : 'Fine',
    motivo ? `Motivo: ${motivo}.` : 'La prova è terminata. Riconsegnare il tablet.',
    ['Esaminatore: vai ai risultati'],
  );
  await chiudi();
  if (!libera) app.sincronizza();
  app.vai('risultati', seduta);
  return true;
}
