import { Nr, gr, wr } from './materiale.js';
import { Dr, Er, Or, U, pr, ur } from '../domain/memoria/materiale.js';
import { eseguiProva, messaggioEsaminatore } from '../tasks/svolgimento.js';
import { Br, Gr, Ir, Lr, Vr, Zr, ei } from './comune.js';
import { ai, ii, si } from '../domain/memoria/f1b.js';
import { ri } from '../domain/memoria/f1a.js';
import { V, Zn } from '../domain/memoria/liste.js';
import { G, K, W, Wr, Y, q } from '../domain/memoria/comune.js';
import { ti } from './annuncio.js';
import { differenza } from '../domain/statistica.js';

export const oi = (e, [t, n]) =>
  e === `forma-colore`
    ? gr(t, 100, 40, 24, pr[n].hex)
    : Nr([
        {
          i: n,
          dentro: (e, n, r) => gr(t, e, n, r),
        },
      ]);

export async function ci(e, t, n, r, i, a) {
  let o = (e) => (n ? `${ur[e[0]]}:${e[1]}` : `${e[0]}:${e[1]}`);
  return eseguiProva(
    e,
    i,
    a,
    {
      materiale: t,
      carico: r.carico,
      tipo: r.tipo,
      studio: r.coppie.map(o).join(` `),
      sonda: o(r.sonda),
      attesa: r.tipo === `bersaglio` ? `si` : `no`,
    },
    async () => {
      let i;
      return (
        n
          ? (await Lr(
              e,
              n,
              r.coppie.map((e) => {
                let [t, n] = si(e);
                return {
                  testo: t,
                  dopo: n,
                };
              }),
              2500,
            ),
            (i = await Vr(e, n, si(r.sonda), `C’era questa coppia?`)))
          : (await Ir(
              e,
              r.coppie.map((e) => oi(t, e)),
              2e3,
              1500,
            ),
            (i = await Br(e, oi(t, r.sonda) + Zr(`Era così?`)))),
        {
          risposta: i.scelta,
          corretta: (i.scelta === `si`) == (r.tipo === `bersaglio`),
          tr_ms: i.rt === null ? null : Math.round(i.rt),
          tocchi_precoci: i.precoci,
        }
      );
    },
  );
}

export const compitoF1B = {
  id: `r1b`,
  codice: `F1B`,
  gruppo: `ricerca`,
  nome: `Riconoscimento di legami`,
  misura: `Legami tra due informazioni`,
  versione: `r1b-0.2-provvisoria`,
  eta: [6, 110],
  risposta: `tempo`,
  consegna: `Per l’esaminatore: scegli il tipo di coppia. La regola compare prima degli esempi.`,
  campi: () => [Or(ri), Er],
  parametri: [
    {
      nome: `Struttura`,
      valore: `2, 3, 4 coppie; 12 domande per carico: 6 uguali, 3 con una caratteristica non usata, 3 ricombinate`,
      origine: [`U`],
    },
    {
      nome: `Coppie`,
      valore: `animale (cane, mucca, pesce, topo) e cifra, a voce; figura e colore; figura e posizione`,
      origine: [`U`, `C`],
    },
    {
      nome: `Tempi`,
      valore: `visive: una ogni 2 s, visibile 1,5 s (1 s per l’elemento semplice di F1A); parlate: una ogni 2,5 s`,
      origine: [`C`],
      nota: `valori di Claude: la scheda diceva «un elemento ogni 2 s»; per due parole dette di seguito ho allungato a 2,5 s`,
    },
    {
      nome: `Colori`,
      valore: `6: rosso, blu, giallo, verde, viola, bianco`,
      origine: [`C`],
      nota: `visione dei colori da controllare prima della prova`,
    },
  ],
  mancante: [`Controllo di nominabilità e somiglianza delle figure.`, `Attendibilità, validità, norme.`],
  async esegui(e) {
    let t = e.s.config.materiale,
      n =
        t === `animale-cifra`
          ? await wr(
              e.p,
              [...ur.map((e) => (e === `mucca` ? `la mucca` : `il ${e}`)), ...U.slice(1)].map((e) => ({
                testo: e,
                timbro: `prima`,
              })),
            )
          : null;
    (n && (e.s.extra.voce = n.descrizione), await ei(e, ai[t]));
    let r = Zn(
      V(`f1b-pratica-${t}`),
      t === `animale-cifra` ? Y(0, 4) : Y(0, 30),
      t === `animale-cifra` ? Y(1, 9) : t === `forma-colore` ? Y(0, 6) : Y(0, 9),
      [2],
      {
        bersaglio: 1,
        nuovo: 0,
        esca: 1,
      },
    );
    for (let i of r) await Gr(e, (await ci(e, t, n, i, `pratica`, !0)).corretta, ai[t]);
    await ti(e);
    let i = 0;
    for (let r of ii(t, Dr(e)))
      (r.carico !== i &&
        (i && (await messaggioEsaminatore(e, `Pausa`, `Ora le coppie diventano di più.`)), (i = r.carico)),
        await ci(e, t, n, r, `B`, !1));
  },
  esiti(e) {
    let t = W(e),
      n = (e, n) => t.filter((t) => t.tipo === e && (n === void 0 || t.carico === n));
    return {
      avvisi: e.config.versione === `completa` ? [] : [`versione breve: indici non interpretabili`],
      indici: [
        {
          nome: `legami: falsi «sì» sulle ricombinate meno falsi «sì» sulle nuove`,
          valore: differenza(K(n(`esca`)), K(n(`nuovo`))),
          ruolo: `primario`,
        },
        {
          nome: `«sì» sulle coppie uguali (quota)`,
          valore: K(n(`bersaglio`)),
          ruolo: `secondario`,
        },
        ...[2, 3, 4].map((e) => ({
          nome: `risposte esatte con ${e} coppie (quota)`,
          valore: G(t.filter((t) => t.carico === e)),
          ruolo: `secondario`,
        })),
        {
          nome: `tempo sulle risposte esatte (mediana)`,
          valore: q(Wr(t)),
          unita: `ms`,
          ruolo: `esplorativo`,
        },
      ],
    };
  },
};
