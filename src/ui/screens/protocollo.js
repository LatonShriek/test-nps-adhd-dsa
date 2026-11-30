import { el, schermata, avviso, tabella, campo } from '../dom.js';
import { azioni, indietro } from '../components/comuni.js';
import { ordine } from '../../domain/sessione/ordine.js';
import { avvisiPerCodice, contrastiPerCodice, NOMI_CONTRASTI, velocitaPerCodice, NOMI_VELOCITA } from '../../domain/sessione/contrasti.js';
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
    el('p', {}, 'Dal protocollo: due sessioni a 3–14 giorni, ordine bilanciato e rotazione a quadrato latino. Qui il quadrato è ciclico e le sessioni si alternano [C]: bilancia le posizioni, non le sequenze tra compiti. Tra un compito e l’altro prevedere le pause.'),
    campo('Numero progressivo del partecipante', numero),
    esito,
    azioni(indietro(app)),
  );
}

export async function schermataContrasti(app) {
  const sedute = await app.archivio.tutti();
  const righe = contrastiPerCodice(sedute, trovaCompito);
  const velocita = velocitaPerCodice(sedute, trovaCompito);
  const avvisi = avvisiPerCodice(sedute, trovaCompito);
  if (app.schermata !== 'contrasti') return; // l’utente è già andato altrove
  schermata(
    'Contrasti per codice',
    avviso('Ultima prova conclusa di ogni test su questo tablet, solo con la versione attuale. I valori con segnalazioni (elencate sotto) non vanno usati senza applicare le regole di validità. K2 richiede punteggi z sui controlli: si calcola fuori dall’app.'),
    tabella(['Codice', ...NOMI_CONTRASTI], righe.map(([codice, ...v]) => [codice, ...v.map(formattaValore)])),
    el('h2', {}, 'Segnalazioni sulle prove usate'),
    avvisi.length ? tabella(['Codice', 'Compito', 'Segnalazioni'], avvisi) : el('p', {}, 'Nessuna.'),
    el('h2', {}, 'Velocità di risposta (esplorativo)'),
    el('p', {}, 'Le due mediane restano separate: l’eventuale indice combinato richiede i controlli e si calcola fuori dall’app.'),
    tabella(['Codice', ...NOMI_VELOCITA], velocita.map(([codice, ...v]) => [codice, ...v.map(formattaValore)])),
    azioni(indietro(app)),
  );
}
