// Invio al server, prove presenti sul tablet e scaricamento dei file.
import { el, schermata, avviso, bottone, tabella, formattaData, scaricaFile, avvisoInPagina } from '../dom.js';
import { azioni, indietro } from '../components/comuni.js';
import { csvIndici, csvProve } from '../../data/export/csv.js';
import { csvPartecipanti } from '../../data/export/partecipanti.js';
import { csvBatterie } from '../../data/export/batterie.js';
import { riepilogoInvio, statoInvio } from '../../domain/sessione/invio.js';

const oggi = () => new Date().toISOString().slice(0, 10);
const csv = (nome, testo) => scaricaFile(`${nome}_${oggi()}.csv`, testo, 'text/csv');

export async function schermataDati(app) {
  const sedute = (await app.archivio.tutti()).sort((a, b) => b.creata.localeCompare(a.creata));
  const inAttesa = await app.archivio.daInviare();
  if (app.schermata !== 'dati') return; // l’utente è già andato altrove
  const riepilogo = riepilogoInvio(inAttesa, { conServer: Boolean(app.remoto), inLinea: navigator.onLine });
  const errori = [...new Set(inAttesa.filter(([, r]) => r.erroreInvio).map(([, r]) => `${r.codice}: ${r.erroreInvio}`))];

  async function invia() {
    tastoInvia.disabled = true;
    tastoInvia.textContent = 'Invio in corso…';
    const esito = await app.sincronizza();
    avvisoInPagina(
      esito.rimasti ? `Inviati: ${esito.inviati}. Non ancora inviati: ${esito.rimasti}.` : `Inviati: ${esito.inviati}. Ora è tutto sul server.`,
    );
  }
  const tastoInvia = app.remoto && inAttesa.length ? bottone('Invia adesso', () => void invia()) : null;
  async function scaricaServer() {
    try {
      const [s, p] = await Promise.all([app.remoto.scarica('sedute'), app.remoto.scarica('partecipanti')]);
      await csv('server_indici', csvIndici(s));
      await csv('server_prove', csvProve(s));
      await csv('server_partecipanti', csvPartecipanti(p));
    } catch (e) {
      avvisoInPagina(`Scaricamento non riuscito: ${e.message}`);
    }
  }
  const togli = async (s) => {
    if (!confirm(`Togliere dal tablet la prova ${s.codiceTest} di ${s.codice}? La copia sul server resta.`)) return;
    if (await app.archivio.eliminaInviata(s.id)) app.vai('dati');
  };
  const file = (titolo, spiegazione, azione) =>
    el('li', {}, bottone(titolo, azione, 'secondario'), el('span', {}, spiegazione));

  schermata(
    'Dati e invio',
    el('h2', {}, '1. Invio al server'),
    riepilogo.allerta ? avviso(riepilogo.titolo) : el('p', { class: 'stato' }, `✓ ${riepilogo.titolo}`),
    riepilogo.spiegazione && el('p', {}, riepilogo.spiegazione),
    errori.length && el('ul', {}, ...errori.slice(0, 5).map((t) => el('li', {}, `Messaggio del server · ${t}`))),
    tastoInvia && azioni(tastoInvia),
    el(
      'p',
      {},
      'L’invio è automatico: dopo ogni prova, quando si salva un partecipante o si aggiungono attenzione, motivazione e note, quando si apre l’app e quando torna la rete. Anche le prove di collaudo vanno al server, segnate come collaudo. Le prove libere non vengono salvate né inviate.',
    ),
    el('h2', {}, `2. Prove su questo tablet (${sedute.length})`),
    sedute.length
      ? tabella(
          ['Data', 'Codice', 'Test', 'Esito', 'Invio', ''],
          sedute.map((s) => [
            formattaData(s.creata),
            s.codice,
            s.codiceTest,
            s.esito,
            statoInvio(s),
            el(
              'div',
              { class: 'riga-azioni' },
              bottone('Apri', () => app.vai('risultati', s), 'secondario'),
              s.inviato && bottone('Togli dal tablet', () => void togli(s), 'secondario'),
            ),
          ]),
        )
      : el('p', {}, 'Nessuna prova.'),
    sedute.some((s) => s.inviato) &&
      el('p', {}, '«Togli dal tablet» compare solo per le prove già ricevute dal server, e non cancella la copia sul server.'),
    el('h2', {}, '3. Scaricare file'),
    el('p', {}, 'Scaricare non invia nulla al server. I file contengono dati dei partecipanti: non caricarli su GitHub.'),
    el('h3', {}, 'Da questo tablet'),
    el(
      'ul',
      { class: 'elenco-file' },
      file('Indici (CSV)', 'I risultati calcolati: una riga per ogni indice di ogni prova.', () => void csv('indici', csvIndici(sedute))),
      file('Risposte (CSV)', 'Il dettaglio: una riga per ogni stimolo o risposta.', () => void csv('prove', csvProve(sedute))),
      file('Partecipanti (CSV)', 'Codici, gruppo e covariate.', async () => void csv('partecipanti', csvPartecipanti(await app.archivio.partecipanti()))),
      file('Batterie (CSV)', 'Ordine e stato dei compiti, compresi i saltati. Queste informazioni complete non vanno al server.', () => void csv('batterie', csvBatterie(app.batterie.tutte()))),
      file('Copia completa (JSON)', 'Prove, partecipanti e batterie in un solo file, come copia di riserva. L’app non ha un comando per ricaricarlo.', async () =>
        void scaricaFile(
          `copia_${oggi()}.json`,
          JSON.stringify({ sedute, partecipanti: await app.archivio.partecipanti(), batterie: app.batterie.tutte() }),
          'application/json',
        )),
    ),
    app.remoto && el('h3', {}, 'Dal server'),
    app.remoto &&
      el(
        'ul',
        { class: 'elenco-file' },
        file(
          'Scarica dal server (3 file CSV)',
          'Indici, risposte e partecipanti ricevuti dal server. Un esaminatore scarica i propri; amministratore e analista quelli di tutti. Serve la rete.',
          () => void scaricaServer(),
        ),
      ),
    azioni(indietro(app)),
  );
}
