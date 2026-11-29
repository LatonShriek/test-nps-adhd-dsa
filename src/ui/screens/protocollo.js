import { el, schermata, avviso, tabella, campo } from '../dom.js';
import { azioni, indietro } from '../components/comuni.js';
import { ordine } from '../../domain/sessione/ordine.js';
import { contrastiPerCodice, NOMI_CONTRASTI } from '../../domain/sessione/contrasti.js';
import { trovaCompito } from '../../tasks/registro.js';
import { formattaValore } from '../../lib/formato.js';

export function schermataOrdine(app) {
  const numero = el('input', { type: 'number', min: '1', value: '1', inputmode: 'numeric' });
  const esito = el('div', {});
  const aggiorna = () => {
    const o = ordine(Number(numero.value) || 1);
    esito.replaceChildren(
      ...o.sessioni.map((s, i) =>
        el('p', {}, el('strong', {}, `Incontro ${i + 1} · sessione ${s}: `), o[s].join(' → ')),
      ),
    );
  };
  numero.addEventListener('input', aggiorna);
  aggiorna();
  schermata(
    'Ordine di sessioni e compiti',
    el('p', {}, 'Dal protocollo: due sessioni a 3–14 giorni, ordine bilanciato e rotazione a quadrato latino. Qui il quadrato è ciclico e le sessioni si alternano [C]: bilancia le posizioni, non le sequenze tra compiti. B2, opzionale, non è nella rotazione.'),
    campo('Numero progressivo del partecipante', numero),
    esito,
    azioni(indietro(app)),
  );
}

export async function schermataContrasti(app) {
  const righe = contrastiPerCodice(await app.archivio.tutti(), trovaCompito);
  if (app.schermata !== 'contrasti') return; // l’utente è già andato altrove
  schermata(
    'Contrasti per codice',
    avviso('Ultima prova conclusa di ogni test su questo tablet. Leggere sempre i controlli della singola prova. K2 richiede punteggi z sui controlli: si calcola fuori dall’app.'),
    tabella(['Codice', ...NOMI_CONTRASTI], righe.map(([codice, ...v]) => [codice, ...v.map(formattaValore)])),
    azioni(indietro(app)),
  );
}
