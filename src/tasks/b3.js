import { eseguiProva, messaggioEsaminatore } from './svolgimento.js';
import { STIMOLI } from '../ui/stimoli.js';
import { numero } from '../domain/origine.js';
import { mescola } from '../domain/statistica.js';
import { bloccoApprendimento, bloccoTest, indiciApprendimento } from '../domain/prove/b3.js';

export const FIGURE_ASTRATTE = [
  `<path d="M4 20Q8 2 20 6t16-2q2 18-12 18T4 20z" fill="#7a4fb5"/><circle cx="15" cy="13" r="3" fill="#fff"/>`,
  `<path d="M8 7l15-4 11 11-9 9-17-5z M14 9l12 8" fill="none" stroke="#1f7a5c" stroke-width="3"/>`,
  `<g fill="#b5532f"><circle cx="11" cy="8" r="6"/><circle cx="29" cy="8" r="4"/><circle cx="20" cy="18" r="5"/><path d="M11 8L29 8 20 18z" opacity=".5"/></g>`,
  `<path d="M6 4h28L8 20h28" fill="none" stroke="#235f9c" stroke-width="4" stroke-linejoin="bevel"/>`,
  `<path d="M20 12a3 3 0 1 1-3 3 6 6 0 1 1 6 6 9 9 0 1 1-9-9 12 12 0 0 1 14-9" fill="none" stroke="#8a6d00" stroke-width="2.5"/>`,
  `<path d="M5 22L13 3l7 12 7-12 8 19z" fill="#a3326b"/><path d="M13 18h14" stroke="#fff" stroke-width="2"/>`,
  `<rect x="12" y="4" width="16" height="16" fill="none" stroke="#444" stroke-width="3" transform="rotate(20 20 12)"/>`,
  `<path d="M6 12h28M20 3v18" stroke="#444" stroke-width="5"/>`,
];

export const tastiFigure = (e, t, n) => [
  {
    id: e,
    etichetta: ` `,
    disegno: FIGURE_ASTRATTE[n[e]],
    x: 12,
    y: 40,
    l: 76,
    a: 62,
  },
  {
    id: t,
    etichetta: ` `,
    disegno: FIGURE_ASTRATTE[n[t]],
    x: 112,
    y: 40,
    l: 76,
    a: 62,
  },
];

export const DISEGNO_SENZA_PREMIO = `<path data-stimolo="nessun-premio" d="M82 22H118" stroke="#8b95a5" stroke-width="6" fill="none"/>`;

export async function provaApprendimento(e, t, n, r, i, a) {
  let o = e.s.config;
  await eseguiProva(
    e,
    t,
    n,
    {
      n_prova: r + 1,
      coppia: i.coppia,
      sinistra: i.sinistra,
      destra: i.destra,
      vince: i.vince ?? null,
      tipo: i.tipo ?? `apprendimento`,
      figura_sinistra: a[i.sinistra] + 1,
      figura_destra: a[i.destra] + 1,
    },
    async () => {
      let t = await e.p.disegna(STIMOLI.testo(100, 20, `Quale scegli?`, 9)),
        n = e.p.tasti(tastiFigure(i.sinistra, i.destra, a)),
        r = await n.raccogli(t, null),
        s = null;
      return (
        i.vince
          ? (await e.p.pausa(numero(o, `ritardo`)),
            n.togli(),
            (s = r.scelta === i.vince),
            await e.p.disegna(
              s ? STIMOLI.gettone(100, 50, 24) : `<g transform="translate(0 28)">${DISEGNO_SENZA_PREMIO}</g>`,
            ),
            await e.p.pausa(numero(o, `feedback`)))
          : (await e.p.pausa(200), n.togli()),
        await e.p.disegna(``),
        await e.p.pausa(numero(o, `intervallo`)),
        {
          scelta: r.scelta,
          rt_ms: Math.round(r.rt),
          premio: s,
          tipo_input: r.tipo,
        }
      );
    },
  );
}

export const compitoB3 = {
  id: `b3`,
  codice: `B3`,
  gruppo: `protocollo`,
  nome: `Apprendimento probabilistico da feedback`,
  misura: `Apprendimento da premio e da errore`,
  versione: `b3-0.2-provvisoria`,
  eta: [6, 17],
  risposta: `tempo`,
  consegna: `Vedrai due figure: toccane una. Dopo comparirà un gettone oppure un trattino. Alcune figure portano il gettone più spesso, ma non sempre. Cerca di ottenere più gettoni possibile.`,
  campi: () => [
    {
      id: `blocchi`,
      nome: `Blocchi di apprendimento`,
      valore: 2,
      opzioni: [`2`, `3`],
      origine: [`PDF`],
    },
    {
      id: `perCoppia`,
      nome: `Prove per coppia in ogni blocco`,
      valore: 20,
      origine: [`PDF`],
    },
    {
      id: `ritardo`,
      nome: `Ritardo del feedback (ms)`,
      valore: 500,
      origine: [`PDF`],
    },
    {
      id: `feedback`,
      nome: `Durata del feedback (ms)`,
      valore: 1e3,
      origine: [`C`],
    },
    {
      id: `intervallo`,
      nome: `Intervallo (ms)`,
      valore: 500,
      origine: [`C`],
    },
  ],
  parametri: [
    {
      nome: `Coppie`,
      valore: `A/B 80/20, C/D 70/30, E/F 60/40`,
      origine: [`PDF`],
    },
    {
      nome: `Programma dei premi`,
      valore: `proporzioni esatte per blocco; in ogni prova una sola delle due vince`,
      origine: [`C`],
    },
    {
      nome: `Apprendimento`,
      valore: `2 blocchi da 60; terzo blocco impostabile dopo il collaudo`,
      origine: [`PDF`],
    },
    {
      nome: `Test`,
      valore: `36 prove senza feedback, senza annunciare il cambio`,
      origine: [`PDF`],
    },
    {
      nome: `Figure`,
      valore: `6 figure originali, assegnate a caso alle lettere; lati bilanciati`,
      origine: [`PDF`, `C`],
    },
    {
      nome: `Tempo per scegliere`,
      valore: `senza limite`,
      origine: [`C`],
    },
    {
      nome: `Pratica`,
      valore: `4 prove con due figure a parte`,
      origine: [`C`],
    },
    {
      nome: `Interpretazione`,
      valore: `K6 esplorativo`,
      origine: [`D9`],
    },
  ],
  mancante: [`La distinguibilità delle figure per i bambini non è stata provata.`],
  async esegui(e) {
    let t = e.s.config;
    await e.p.preparaAudio();
    let n = mescola(e.caso, [0, 1, 2, 3, 4, 5]),
      r = {
        A: n[0],
        B: n[1],
        C: n[2],
        D: n[3],
        E: n[4],
        F: n[5],
        X: 6,
        Y: 7,
      };
    e.s.extra.assegnazione = `ABCDEF`
      .split(``)
      .map((e) => `${e}=${r[e] + 1}`)
      .join(` `);
    for (let t = 0; t < 4; t++)
      await provaApprendimento(
        e,
        `pratica`,
        !0,
        t,
        {
          coppia: `XY`,
          sinistra: t % 2 ? `Y` : `X`,
          destra: t % 2 ? `X` : `Y`,
          vince: t === 2 ? `Y` : `X`,
        },
        r,
      );
    await messaggioEsaminatore(e, `Ora si comincia`, `Cerca di ottenere più gettoni possibile.`, `Inizia`);
    for (let n = 1; n <= numero(t, `blocchi`); n++) {
      for (let [i, a] of bloccoApprendimento(e.caso, numero(t, `perCoppia`)).entries())
        await provaApprendimento(e, `apprendimento-${n}`, !1, i, a, r);
      n < numero(t, `blocchi`) &&
        (await messaggioEsaminatore(e, `Piccola pausa`, `Quando sei pronto, continuiamo.`, `Continua`));
    }
    await messaggioEsaminatore(e, `Continua`, `Scegli ogni volta la figura che ti sembra migliore.`, `Continua`);
    for (let [t, n] of bloccoTest(e.caso).entries()) await provaApprendimento(e, `test`, !1, t, n, r);
  },
  esiti(e) {
    let t = indiciApprendimento(e),
      n = [];
    return (
      t.blocchi.length &&
        t.blocchi.every((e) => (e.acc ?? 0) <= 0.55) &&
        n.push(`in nessun blocco oltre il 55% in apprendimento: indici di test non interpretabili`),
      {
        avvisi: n,
        indici: [
          ...t.blocchi.flatMap((e) => [
            {
              nome: `accuratezza ${e.blocco}`,
              valore: e.acc,
            },
            {
              nome: `scelte di A nella coppia A/B, ${e.blocco}`,
              valore: e.ab,
            },
          ]),
          {
            nome: `scegli A`,
            valore: t.scegliA,
            ruolo: `esplorativo`,
          },
          {
            nome: `evita B`,
            valore: t.evitaB,
            ruolo: `esplorativo`,
          },
          {
            nome: `asimmetria (K6) [D9]`,
            valore: t.asimmetria,
            ruolo: `esplorativo`,
          },
          {
            nome: `win-stay`,
            valore: t.winStay,
            ruolo: `esplorativo`,
          },
          {
            nome: `lose-shift`,
            valore: t.loseShift,
            ruolo: `esplorativo`,
          },
        ],
      }
    );
  },
};
