import { el, schermata, avviso, bottone, tabella, formattaData, scaricaFile, avvisoInPagina } from '../dom.js';
import { azioni, indietro } from '../components/comuni.js';
import { csvIndici, csvProve } from '../../data/export/csv.js';
import { csvPartecipanti } from '../../data/export/partecipanti.js';
import { csvBatterie } from '../../data/export/batterie.js';

const oggi = () => new Date().toISOString().slice(0, 10);
const csv = (nome, testo) => scaricaFile(`${nome}_${oggi()}.csv`, testo, 'text/csv');

export async function schermataDati(app) {
  const sedute = (await app.archivio.tutti()).sort((a, b) => b.creata.localeCompare(a.creata));
  const inAttesa = await app.archivio.daInviare();
  if (app.schermata !== 'dati') return; // l’utente è già andato altrove
  const errori = inAttesa.filter(([, r]) => r.erroreInvio);

  async function invia() {
    const esito = await app.sincronizza();
    if (app.schermata !== 'dati') return;
    await app.vai('dati');
    setTimeout(() => avvisoInPagina(`Inviati: ${esito.inviati}. Ancora da inviare: ${esito.rimasti}.`), 100);
  }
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
  schermata(
    'Dati e invio al server',
    el('p', {}, `Prove su questo tablet: ${sedute.length}. Record da inviare: ${inAttesa.length}.`),
    errori.length && avviso(`Errori di invio: ${errori.map(([, r]) => `${r.codice}: ${r.erroreInvio}`).slice(0, 5).join(' | ')}`),
    azioni(
      app.remoto && bottone('Invia adesso', () => void invia()),
      bottone('Indici del tablet (CSV)', () => void csv('indici', csvIndici(sedute)), 'secondario'),
      bottone('Prove del tablet (CSV)', () => void csv('prove', csvProve(sedute)), 'secondario'),
      bottone('Partecipanti del tablet (CSV)', async () => void csv('partecipanti', csvPartecipanti(await app.archivio.partecipanti())), 'secondario'),
      bottone('Batterie del tablet (CSV)', () => void csv('batterie', csvBatterie(app.batterie.tutte())), 'secondario'),
      bottone(
        'Copia completa del tablet (JSON)',
        async () =>
          void scaricaFile(
            `copia_${oggi()}.json`,
            JSON.stringify({ sedute, partecipanti: await app.archivio.partecipanti(), batterie: app.batterie.tutte() }),
            'application/json',
          ),
        'secondario',
      ),
      app.remoto && bottone('Scarica dal server (CSV)', () => void scaricaServer(), 'secondario'),
      indietro(app),
    ),
    tabella(
      ['Data', 'Codice', 'Test', 'Esito', 'Server', ''],
      sedute.map((s) => [
        formattaData(s.creata),
        s.codice,
        s.codiceTest,
        s.esito,
        s.inviato ? 'inviata' : 'da inviare',
        el(
          'div',
          { class: 'riga-azioni' },
          bottone('Apri', () => app.vai('risultati', s), 'secondario'),
          s.inviato && bottone('Togli dal tablet', () => void togli(s), 'secondario'),
        ),
      ]),
    ),
  );
}
