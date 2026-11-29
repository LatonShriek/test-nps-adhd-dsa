import { el, schermata, avviso, bottone } from '../dom.js';
import { scheda, azioni, indietro, AVVISO_FASE } from '../components/comuni.js';
import { COMPITI } from '../../tasks/registro.js';
import { SESSIONI } from '../../domain/sessione/ordine.js';

const TITOLI = {
  protocollo: ['Protocollo ADHD/DSA · 6–17 anni', 'I punti aperti usano le proposte D1–D16 come impostazioni provvisorie: nessuna raccolta dati finché non sono confermate.'],
  ricerca: ['Memoria di lavoro · modulo di ricerca', 'Compiti costruiti sui modelli teorici, separati dal protocollo. Parametri provvisori. Per un primo giro scegliere «breve» nelle impostazioni. Senza registrazioni si usa la voce sintetica del tablet, solo per il collaudo.'],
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
          c.misura + (c.id === 'b2' ? ' · opzionale, solo 6–11 anni' : ''),
          bottone('Apri', () => app.vai('compito', c.id)),
        ),
      ),
    );
  const compiti = COMPITI.filter((c) => c.gruppo === gruppo);
  const corpo =
    gruppo === 'protocollo'
      ? Object.entries(SESSIONE).flatMap(([lettera, nome]) => [
          el('h2', {}, nome),
          carte(compiti.filter((c) => (SESSIONI.A.includes(c.codice) ? 'a' : 'b') === lettera)),
        ])
      : [carte(compiti)];
  schermata(
    titolo,
    avviso(AVVISO_FASE),
    el('p', {}, testo),
    gruppo === 'protocollo' &&
      azioni(
        bottone('Ordine di sessioni e compiti', () => app.vai('ordine'), 'secondario'),
        bottone('Contrasti per codice', () => app.vai('contrasti'), 'secondario'),
      ),
    ...corpo,
    azioni(indietro(app)),
  );
}
