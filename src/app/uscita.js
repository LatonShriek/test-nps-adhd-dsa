// «Indietro» durante qualunque esercizio. Se un tempo sta correndo, la prova in corso si annulla e
// compare la pausa (che permette di continuare o uscire). Altrimenti si chiede conferma e,
// finché la domanda è aperta, nessuna nuova prova può partire.
import { bottone, el } from '../ui/dom.js';

export const MOTIVO_INDIETRO = 'tasto Indietro durante la prova';

export function preparaIndietro(palco) {
  let esci;
  let domanda = null;
  const richiesta = new Promise((fatto) => (esci = fatto));

  function chiudiDomanda() {
    domanda?.remove();
    domanda = null;
    palco.riprendi();
  }
  function premi() {
    if (domanda) return;
    // A2 usa una tavola propria; negli altri compiti i tempi sono quelli del palco.
    if (palco.tavola?.interrompi) return palco.tavola.interrompi(MOTIVO_INDIETRO);
    if (palco.inProva && palco.abort.size) return palco.interrompi(MOTIVO_INDIETRO);
    palco.sospendi();
    domanda = el(
      'div',
      { class: 'velo sopra' },
      el(
        'div',
        { class: 'carta' },
        el('h2', {}, 'Tornare indietro?'),
        el('p', {}, 'Uscendo, questo compito si interrompe.'),
        el(
          'div',
          { class: 'azioni' },
          bottone('Continua la prova', chiudiDomanda),
          bottone('Esci e torna indietro', () => esci(), 'secondario'),
        ),
      ),
    );
    document.body.append(domanda);
  }
  const tasto = bottone('← Indietro', premi, 'secondario esci-prova');
  document.body.append(tasto);
  return {
    richiesta,
    premi,
    togli() {
      tasto.remove();
      domanda?.remove();
    },
  };
}
