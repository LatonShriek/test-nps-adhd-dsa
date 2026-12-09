// Prove svolte da un partecipante, con accesso ai risultati di ciascuna.
import { el, schermata, avviso, bottone, tabella, formattaData } from '../dom.js';
import { azioni, indietro } from '../components/comuni.js';
import { statoInvio } from '../../domain/sessione/invio.js';

export async function schermataProvePartecipante(app, codice) {
  const tutte = await app.archivio.tutti();
  if (app.schermata !== 'prove-partecipante') return; // l’utente è già andato altrove
  const sedute = tutte.filter((s) => s.codice === codice).sort((a, b) => b.creata.localeCompare(a.creata));
  const valide = (s) => s.prove.filter((p) => !p.pratica && !p.annullata).length;
  schermata(
    `Prove svolte · ${codice}`,
    avviso('Le prove registrate su questo tablet. Le prove libere non vengono salvate e non compaiono qui.'),
    sedute.length
      ? tabella(
          ['Data', 'Test', 'Esito', 'Prove valide', 'Invio', ''],
          sedute.map((s) => [
            formattaData(s.creata),
            `${s.codiceTest}${s.collaudo ? ' (collaudo)' : ''}`,
            s.esito,
            String(valide(s)),
            statoInvio(s),
            bottone('Risultati', () => app.vai('risultati', s), 'secondario'),
          ]),
        )
      : el('p', {}, 'Nessuna prova svolta da questo partecipante su questo tablet.'),
    azioni(indietro(app)),
  );
}
