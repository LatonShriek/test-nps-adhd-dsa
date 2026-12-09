import { el, schermata, avviso, bottone, campo, menu, tabella } from '../dom.js';
import { azioni, indietro } from '../components/comuni.js';
import { GRUPPI, COVARIATE, controllaPartecipante } from '../../domain/sessione/partecipante.js';

export async function schermataPartecipanti(app, daModificare = null) {
  const elenco = (await app.archivio.partecipanti()).sort((a, b) => a.codice.localeCompare(b.codice));
  if (app.schermata !== 'partecipanti') return; // l’utente è già andato altrove
  const p = daModificare ?? { codice: '', sesso: '', gruppo: '', covariate: {} };
  const codice = el('input', { type: 'text', autocomplete: 'off', maxlength: '20', value: p.codice });
  codice.disabled = Boolean(daModificare);
  const sesso = menu([['', '—'], ['F', 'F'], ['M', 'M'], ['altro/non indicato', 'altro o non indicato']]);
  sesso.value = p.sesso;
  const gruppo = menu(GRUPPI);
  gruppo.value = p.gruppo;
  const comandi = COVARIATE.map((c) => [
    c,
    el('input', { type: 'text', autocomplete: 'off', maxlength: String(c.max ?? 40), value: p.covariate[c.id] ?? '' }),
  ]);
  const errori = el('p', { class: 'avviso', role: 'alert' });
  errori.hidden = true;

  async function salva(poiProve = false) {
    const nuovo = {
      ...p,
      codice: codice.value.trim(),
      sesso: sesso.value,
      gruppo: gruppo.value,
      covariate: Object.fromEntries(comandi.map(([c, i]) => [c.id, i.value.trim()])),
    };
    const problemi = controllaPartecipante(nuovo);
    if (!daModificare && elenco.some((x) => x.codice === nuovo.codice)) problemi.push('Codice già presente.');
    if (problemi.length) {
      errori.hidden = false;
      errori.textContent = problemi.join(' ');
      return;
    }
    await app.archivio.salvaPartecipante(nuovo);
    app.ultimoCodice = nuovo.codice;
    app.sincronizza();
    if (poiProve) app.vai('elenco', 'protocollo');
    else app.vai('partecipanti');
  }
  schermata(
    'Partecipanti',
    avviso(
      'Solo codici. Non scrivere nomi, codice fiscale, date di nascita o scuola. L’elenco che collega codice e persona resta fuori dall’app.',
    ),
    el('h2', {}, daModificare ? `Modifica ${p.codice}` : 'Nuovo partecipante'),
    el('div', { class: 'modulo' }, campo('Codice', codice), campo('Sesso', sesso), campo('Gruppo', gruppo)),
    el('p', {}, 'Basta il codice. Tutto il resto è facoltativo e si può aggiungere dopo con «Modifica».'),
    errori,
    azioni(
      bottone('Salva e vai alle prove', () => void salva(true)),
      bottone('Salva', () => void salva(), 'secondario'),
      indietro(app),
    ),
    el(
      'details',
      daModificare ? { open: 'open' } : {},
      el('summary', {}, 'Covariate e punteggi in cartella (facoltativi qui)'),
      el('div', { class: 'modulo' }, ...comandi.map(([c, i]) => campo(c.nome, i))),
    ),
    daModificare && azioni(bottone('Salva modifiche', () => void salva(), 'secondario')),
    elenco.length &&
      tabella(
        ['Codice', 'Gruppo', ''],
        elenco.map((x) => [
          x.codice,
          GRUPPI.find(([v]) => v === x.gruppo)?.[1] ?? '',
          el(
            'div',
            { class: 'riga-azioni' },
            bottone('Prove svolte', () => app.vai('prove-partecipante', x.codice), 'secondario'),
            bottone('Modifica', () => app.vai('partecipanti', x), 'secondario'),
          ),
        ]),
      ),
  );
}
