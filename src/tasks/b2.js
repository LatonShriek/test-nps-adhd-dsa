import { STIMOLI } from '../ui/stimoli.js';
import { eseguiProva, messaggioEsaminatore } from './svolgimento.js';
import { dueTasti } from '../ui/palco.js';
import { numero } from '../domain/origine.js';
import { mescola, serie } from '../domain/statistica.js';
import { CONDIZIONI_B2, durateAttesa, generaScelte, indiciAttesa } from '../domain/prove/b2.js';

export const disegnaPremio = (quanti) =>
  serie(quanti, (i) => STIMOLI.gettone(100 + (i - (quanti - 1) / 2) * 30, 40, 13)).join('');

export const disegnaBarraAttesa = (parte) =>
  `<rect x="30" y="36" width="140" height="10" rx="3" fill="none" stroke="#fff" stroke-width=".8"/><rect x="31" y="37" width="${(138 * parte).toFixed(1)}" height="8" rx="2" fill="#8ee6a8"/>`;

export const iconaPremio = (quanti) =>
  serie(quanti, (i) => STIMOLI.gettone(20 + (i - (quanti - 1) / 2) * 12, 12, 6, '#1c2430')).join('');

async function attendi(palco, secondi) {
  if (secondi <= 0) return 0;
  const inizio = await palco.disegna(disegnaBarraAttesa(0));
  let ora = inizio;
  while (ora - inizio < secondi * 1000)
    ora = await palco.disegna(disegnaBarraAttesa(Math.min(1, (ora - inizio) / (secondi * 1000))));
  return Math.round(ora - inizio);
}

function unaScelta(seduta, { blocco, pratica, indice, condizione, subitoA }) {
  const cfg = seduta.s.config;
  const breve = numero(cfg, 'attesaBreve');
  const lunga = numero(cfg, 'attesaLunga');
  const dati = { n_prova: indice + 1, condizione, lato_subito: subitoA };
  return eseguiProva(seduta, blocco, pratica, dati, async () => {
    const palco = seduta.p;
    const subito = ['subito', `1 gettone, attesa corta (${breve} s)`, iconaPremio(1)];
    const dopo = ['dopo', `2 gettoni, attesa lunga (${lunga} s)`, iconaPremio(2)];
    const inizio = await palco.disegna(STIMOLI.testo(100, 40, 'Quale scegli?', 11));
    const tasti = palco.tasti(subitoA === 'sinistra' ? dueTasti(subito, dopo) : dueTasti(dopo, subito));
    const risposta = await tasti.raccogli(inizio, null);
    tasti.togli();
    const durate = durateAttesa(condizione, risposta.scelta, cfg);
    const prima = await attendi(palco, durate.prima);
    await palco.disegna(disegnaPremio(risposta.scelta === 'dopo' ? 2 : 1));
    palco.tono(palco.oraAudio, 880, 120, 0.2);
    await palco.pausa(numero(cfg, 'premioMs'));
    const seguente = await attendi(palco, durate.dopo);
    await palco.disegna('');
    return {
      scelta: risposta.scelta,
      tempo_scelta_ms: Math.round(risposta.rt),
      attesa_prima_del_premio_ms: prima,
      attesa_dopo_il_premio_ms: seguente,
      tipo_input: risposta.tipo,
    };
  });
}

export const compitoB2 = {
  id: 'b2',
  codice: 'B2',
  gruppo: 'protocollo',
  nome: 'Premio piccolo presto o grande più tardi',
  misura: 'Scelta con attesa reale: scegliere subito accorcia oppure no (esplorativo)',
  versione: 'b2-0.4-provvisoria',
  eta: [6, 17],
  risposta: 'tempo',
  consegna:
    'Ogni volta scegli: 1 gettone dopo un’attesa corta, oppure 2 gettoni dopo un’attesa lunga. Scegli quello che preferisci: non c’è una risposta giusta.',
  campi: () => [
    { id: 'attesaBreve', nome: 'Attesa corta (s)', valore: 2, origine: ['L'] },
    { id: 'attesaLunga', nome: 'Attesa lunga (s)', valore: 30, origine: ['L'] },
    { id: 'scelte', nome: 'Scelte per condizione', valore: 10, origine: ['C'] },
    { id: 'premioMs', nome: 'Gettoni visibili (ms)', valore: 1500, origine: ['C'] },
  ],
  parametri: [
    {
      nome: 'Condizioni',
      valore: '«accorcia»: dopo il premio piccolo si passa subito avanti. «uguale»: dopo il premio piccolo si aspetta fino a 30 s in tutto',
      origine: ['L'],
      nota: 'Marco et al., 2009 (letto in riassunto). L’originale usa punti e una cornice di gioco',
    },
    { nome: 'Premi', valore: '1 gettone o 2 gettoni', origine: ['L', 'C'] },
    {
      nome: 'Ordine',
      valore: 'condizioni in due blocchi, ordine estratto; la regola non viene annunciata',
      origine: ['C'],
    },
    {
      nome: 'Numero di scelte',
      valore: '10 per condizione, per contenere la durata (con 30 s: fino a circa 10 minuti)',
      origine: ['C'],
      nota: 'Bitsakou et al. usano 15 scelte in una sola condizione',
    },
    { nome: 'Pratica', valore: '2 scelte obbligate: prima il piccolo, poi il grande', origine: ['L'] },
  ],
  mancante: [
    'Nessun premio reale ai bambini: i gettoni esistono solo sullo schermo (decisione dell’autore, 20/12/2026).',
    'Durata e comprensione a 6–17 anni da collaudare.',
  ],
  async esegui(seduta) {
    await seduta.p.preparaAudio();
    for (const [indice, forzata] of ['subito', 'dopo'].entries()) {
      await messaggioEsaminatore(
        seduta,
        'Prova di esempio',
        forzata === 'subito' ? 'Per provare, scegli 1 gettone.' : 'Ora scegli 2 gettoni.',
        'Avanti',
      );
      await unaScelta(seduta, { blocco: 'pratica', pratica: true, indice, condizione: 'accorcia', subitoA: 'sinistra' });
    }
    const ordine = mescola(seduta.caso, [...CONDIZIONI_B2]);
    seduta.s.extra.ordine_blocchi = ordine.join(' ');
    for (const [b, condizione] of ordine.entries()) {
      await messaggioEsaminatore(seduta, `Parte ${b + 1} di 2`, 'Scegli ogni volta quello che preferisci.', 'Inizia');
      for (const [indice, s] of generaScelte(seduta.caso, numero(seduta.s.config, 'scelte')).entries())
        await unaScelta(seduta, { blocco: `blocco-${b + 1}`, pratica: false, indice, condizione, ...s });
    }
  },
  esiti(seduta) {
    const r = indiciAttesa(seduta);
    const previste = numero(seduta.config, 'scelte');
    const incompleta = r.n.accorcia < previste || r.n.uguale < previste;
    return {
      avvisi: incompleta ? ['non tutte le scelte previste sono presenti'] : [],
      indici: [
        { nome: 'scelte del premio grande, subito accorcia (quota)', valore: r.accorcia, ruolo: 'esplorativo' },
        { nome: 'scelte del premio grande, durata uguale (quota)', valore: r.uguale, ruolo: 'esplorativo' },
        { nome: 'differenza: durata uguale − accorcia', valore: r.differenza, ruolo: 'esplorativo' },
      ],
    };
  },
};
