import { consegnaPerEta } from '../../domain/sessione/consegne.js';
import { el, schermata, avviso, bottone } from '../dom.js';
import { azioni, indietro, legendaOrigini, parametro, AVVISO_FASE } from '../components/comuni.js';
import { trovaCompito } from '../../tasks/registro.js';
import { cifreMancanti } from '../../tasks/a1.js';

export function schermataCompito(app, id) {
  const c = trovaCompito(id);
  const mancanti = id === 'a1' ? cifreMancanti() : [];
  schermata(
    `${c.codice} · ${c.nome}`,
    avviso(AVVISO_FASE),
    el('p', {}, `${c.misura}. Versione ${c.versione}.`),
    mancanti.length && avviso(`A1 è bloccato: mancano le registrazioni delle cifre ${mancanti.join(', ')} (vedi docs/AUDIO.md).`),
    id === 'a1' && !mancanti.length &&
      avviso('Voci PROVVISORIE create con sintesi vocale: ascoltarle in cuffia. Da sostituire prima della raccolta (vedi docs/AUDIO.md).'),
    azioni(
      !mancanti.length && bottone('Prova con un partecipante', () => app.vai('preparazione', id)),
      !mancanti.length && bottone('Prova libera', () => app.vai('libera', id), 'secondario'),
      indietro(app),
    ),
    el('h2', {}, 'Consegna'),
    el('p', {}, c.consegna),
    consegnaPerEta(c, 6) !== c.consegna && el('p', {}, `Fino a 8 anni: ${consegnaPerEta(c, 6)}`),
    el('h2', {}, 'Parametri e origine'),
    legendaOrigini(),
    el('ul', {}, ...c.parametri.map(parametro)),
    el('h2', {}, 'Cosa manca'),
    el('ul', {}, ...c.mancante.map((m) => el('li', {}, m))),
  );
}
