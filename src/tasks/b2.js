import { elencoNumeri, serie } from '../domain/statistica.js';
import { STIMOLI } from '../ui/stimoli.js';
import { eseguiProva, messaggioEsaminatore } from './svolgimento.js';
import { dueTasti } from '../ui/palco.js';
import { numero } from '../domain/origine.js';
import { areaSottoCurva, generaProveAttesa, scelteRitardate } from '../domain/prove/b2.js';

export const disegnaPremio = (e) => serie(e, (t) => STIMOLI.gettone(100 + (t - (e - 1) / 2) * 30, 40, 13)).join(``);

export const disegnaBarraAttesa = (e) =>
  `<rect x="30" y="36" width="140" height="10" rx="3" fill="none" stroke="#fff" stroke-width=".8"/><rect x="31" y="37" width="${(138 * e).toFixed(1)}" height="8" rx="2" fill="#8ee6a8"/>`;

export const iconaPremio = (e) =>
  serie(e, (t) => STIMOLI.gettone(20 + (t - (e - 1) / 2) * 12, 12, 6, `#1c2430`)).join(``);

export const compitoB2 = {
  id: `b2`,
  codice: `B2`,
  gruppo: `protocollo`,
  nome: `Premio subito o dopo un’attesa (attesa reale)`,
  misura: `Sconto del ritardo (opzionale)`,
  versione: `b2-0.3-provvisoria`,
  eta: [6, 11],
  risposta: `tempo`,
  consegna: `Ogni volta puoi scegliere: 1 gettone subito, oppure 3 gettoni dopo aver aspettato. Scegli quello che preferisci: non c’è una risposta giusta.`,
  campi: () => [
    {
      id: `attese`,
      nome: `Attese (s)`,
      valore: `0, 5, 10, 20`,
      origine: [`PDF`],
    },
    {
      id: `ripetizioni`,
      nome: `Prove per attesa`,
      valore: 6,
      origine: [`PDF`],
    },
    {
      id: `premioMs`,
      nome: `Gettoni visibili dopo la scelta (ms)`,
      valore: 1500,
      origine: [`C`],
    },
  ],
  parametri: [
    {
      nome: `Prove`,
      valore: `24: 4 attese × 6, in ordine casuale`,
      origine: [`PDF`],
    },
    {
      nome: `Lato delle due scelte`,
      valore: `bilanciato entro ogni attesa`,
      origine: [`C`],
    },
    {
      nome: `Durante l’attesa`,
      valore: `barra che si riempie`,
      origine: [`PDF`],
    },
    {
      nome: `Dopo la scelta immediata`,
      valore: `prima compare il gettone, poi passa un’attesa pari a quella della scelta ritardata: scegliere subito non accorcia la prova`,
      origine: [`C`],
      nota: `proposta di Claude approvata dall’autore il 28/11/2026; non verificata in letteratura. La consegna non annuncia la regola`,
    },
    {
      nome: `Pratica`,
      valore: `2 prove (attese 0 e 5 s)`,
      origine: [`C`],
    },
    {
      nome: `Versione ipotetica (dai 12 anni)`,
      valore: `non realizzata ed esclusa dal pilota (scelta dell’autore, 28/11/2026): manca la tabella degli importi`,
      origine: [`D12`],
    },
  ],
  mancante: [
    `Versione ipotetica dai 12 anni: rinviata (D12) ed esclusa dal pilota.`,
  ],
  async esegui(e) {
    let t = e.s.config;
    await e.p.preparaAudio();
    let n = (n, r, i, a) =>
      eseguiProva(
        e,
        n,
        r,
        {
          n_prova: i + 1,
          attesa_s: a.attesa,
          lato_subito: a.subitoA,
        },
        async () => {
          let n = [`subito`, `1 gettone subito`, iconaPremio(1)],
            r = [`dopo`, `3 gettoni dopo ${a.attesa} secondi`, iconaPremio(3)],
            i = await e.p.disegna(STIMOLI.testo(100, 40, `Quale scegli?`, 11)),
            o = e.p.tasti(a.subitoA === `sinistra` ? dueTasti(n, r) : dueTasti(r, n)),
            s = await o.raccogli(i, null);
          o.togli();
          let attendi = async () => {
            let inizio = await e.p.disegna(disegnaBarraAttesa(0)),
              ora = inizio;
            for (; ora - inizio < a.attesa * 1e3;)
              ora = await e.p.disegna(
                disegnaBarraAttesa(Math.min(1, (ora - inizio) / (a.attesa * 1e3))),
              );
            return Math.round(ora - inizio);
          };
          let dopo = s.scelta === `dopo`,
            prima = dopo && a.attesa > 0 ? await attendi() : 0;
          await e.p.disegna(disegnaPremio(dopo ? 3 : 1));
          e.p.tono(e.p.oraAudio, 880, 120, 0.2);
          await e.p.pausa(numero(t, `premioMs`));
          // dopo «subito» passa lo stesso tempo: scegliere subito non accorcia la prova
          let pareggiata = s.scelta === `subito` && a.attesa > 0 ? await attendi() : 0;
          await e.p.disegna(``);
          return {
            scelta: s.scelta,
            tempo_scelta_ms: Math.round(s.rt),
            attesa_effettiva_ms: prima,
            attesa_dopo_subito_ms: pareggiata,
            tipo_input: s.tipo,
          };
        },
      );
    (await n(`pratica`, !0, 0, {
      attesa: 0,
      subitoA: `sinistra`,
    }),
      await n(`pratica`, !0, 1, {
        attesa: 5,
        subitoA: `destra`,
      }),
      await messaggioEsaminatore(e, `Ora si comincia`, `Scegli ogni volta quello che preferisci.`, `Inizia`));
    for (let [r, i] of generaProveAttesa(e.caso, elencoNumeri(t, `attese`), numero(t, `ripetizioni`)).entries())
      await n(`prova`, !1, r, i);
  },
  esiti(e) {
    let t = scelteRitardate(e);
    return {
      avvisi: t.some((t) => t.n < numero(e.config, `ripetizioni`)) ? [`non tutte le prove previste sono presenti`] : [],
      indici: [
        ...t.map((e) => ({
          nome: `quota di scelte ritardate, attesa ${e.attesa} s`,
          valore: e.q,
        })),
        {
          nome: `area sotto la curva`,
          valore: t.every((e) => e.q !== null)
            ? areaSottoCurva(
                t.map((e) => ({
                  x: e.attesa,
                  y: e.q,
                })),
              )
            : null,
          ruolo: `esplorativo`,
        },
      ],
    };
  },
};
