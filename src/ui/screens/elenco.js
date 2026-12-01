import { el, schermata, avviso, bottone } from '../dom.js';
import { scheda, azioni, indietro, AVVISO_FASE } from '../components/comuni.js';
import { COMPITI } from '../../tasks/registro.js';
import { SESSIONI } from '../../domain/sessione/ordine.js';

const TITOLI = {
  protocollo: ['Protocollo ADHD/DSA · 6–17 anni', 'Versioni provvisorie, da collaudare: nessuna raccolta dati prima delle autorizzazioni. Due sessioni; l’ordine è nel pulsante qui sotto.'],
};
const SESSIONE = { a: 'Sessione A', b: 'Sessione B' };

export function schermataElenco(app, gruppo) {
  const [titolo, testo] = TITOLI[gruppo];
  const carte = (lista) =>
    el(
      'div',
      { class: 'griglia' },
      ...lista.map((c) =>
        scheda(
          `${c.codice} · ${c.nome}`,
          c.misura,
          bottone('Apri', () => app.vai('compito', c.id)),
        ),
      ),
    );
  const compiti = COMPITI.filter((c) => c.gruppo === gruppo);
  const corpo = Object.entries(SESSIONE).flatMap(([lettera, nome]) => [
    el('h2', {}, nome),
    carte(compiti.filter((c) => (SESSIONI.A.includes(c.codice) ? 'a' : 'b') === lettera)),
  ]);
  schermata(
    titolo,
    avviso(AVVISO_FASE),
    el('p', {}, testo),
    app.ultimoCodice && el('p', {}, `Partecipante già selezionato: ${app.ultimoCodice}. Si può cambiare prima di avviare.`),
    azioni(
      bottone('Avvia batteria', () => app.vai('batteria', 'partecipante')),
      bottone('Ordine di sessioni e compiti', () => app.vai('ordine'), 'secondario'),
      bottone('Contrasti per codice', () => app.vai('contrasti'), 'secondario'),
    ),
    ...corpo,
    azioni(indietro(app)),
  );
}
