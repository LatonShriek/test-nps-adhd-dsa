import { G, J, K, Kr, W, qr } from '../domain/memoria/comune.js';
import { ti } from './annuncio.js';
import { eseguiProva, messaggioEsaminatore } from '../tasks/svolgimento.js';
import { Br, Gr, Ir, Lr, Vr, Xr, Zr, ei } from './comune.js';
import { di, fi, pi, ui } from '../domain/memoria/f1c.js';
import { Dr, Er, Or, sr } from '../domain/memoria/materiale.js';
import { Pr, wr } from './materiale.js';
import { Qn, V } from '../domain/memoria/liste.js';
import { differenza } from '../domain/statistica.js';

export async function mi(e, t, n, r, i, a) {
  let o = (e) => (t === `verbale` ? J[e] : String(e));
  return eseguiProva(
    e,
    i,
    a,
    {
      materiale: t,
      condizione: r.condizione,
      tipo: r.tipo,
      studio: r.studio.map((e) => `${o(e.x)}${e.ricorda ? `+` : `-`}`).join(` `),
      sonda: o(r.sonda),
      attesa: r.si ? `si` : `no`,
    },
    async () => {
      let i;
      return (
        n
          ? (await Lr(
              e,
              n,
              r.studio.map((e) => ({
                testo: J[e.x],
                timbro: e.ricorda ? `prima` : `seconda`,
              })),
              2e3,
            ),
            (i = await Vr(e, n, [J[r.sonda]], `Detta dalla prima voce?`)))
          : (await Ir(
              e,
              r.studio.map((e) => Xr(t, e.x, e.ricorda ? di : fi)),
              2e3,
              1e3,
            ),
            (i = await Br(e, Xr(t, r.sonda, `#f4f1e8`) + Zr(`Tra i gialli?`)))),
        {
          risposta: i.scelta,
          corretta: (i.scelta === `si`) === r.si,
          tr_ms: i.rt === null ? null : Math.round(i.rt),
          tocchi_precoci: i.precoci,
        }
      );
    },
  );
}

export const compitoF1C = {
  id: `r1c`,
  codice: `F1C`,
  gruppo: `ricerca`,
  nome: `Filtro di elementi`,
  misura: `Tenere fuori ciò che va ignorato`,
  versione: `r1c-0.2-provvisoria`,
  eta: [6, 110],
  risposta: `tempo`,
  consegna: `Per l’esaminatore: scegli il materiale. Nel verbale fai sentire prima le due voci.`,
  campi: () => [Or(Kr), Er],
  parametri: [
    {
      nome: `Condizioni`,
      valore: `2 da ricordare; 4 da ricordare; 2 da ricordare più 2 da ignorare, in questo ordine; 8 domande per condizione`,
      origine: [`U`, `C`],
      nota: `ordine fisso scelto da Claude: confonde la condizione con pratica e stanchezza; da controbilanciare nello studio. Nel 2+2: 4 «sì», 2 nuovi, 2 elementi ignorati`,
    },
    {
      nome: `Tempi`,
      valore: `un elemento ogni 2 s (visivi: 1 s acceso); domanda dopo 1 s; risposta senza limite`,
      origine: [`C`],
      nota: `uguali a F1A`,
    },
    {
      nome: `Cosa ignorare`,
      valore: `figure e posizioni: giallo da ricordare, blu da ignorare, domanda in bianco; parole: seconda voce da ignorare`,
      origine: [`U`, `C`],
    },
  ],
  mancante: [
    `Le due voci (femminile e maschile) sono sintesi vocali provvisorie: comprensione e distinzione non verificate con ascoltatori.`,
    `Attendibilità, validità, norme.`,
  ],
  async esegui(e) {
    let t = e.s.config.materiale,
      n =
        t === `verbale`
          ? await wr(e.p, [
              ...sr.flatMap((e) => [
                {
                  testo: e,
                  timbro: `prima`,
                },
                {
                  testo: e,
                  timbro: `seconda`,
                },
              ]),
              {
                testo: `questa è la prima voce`,
                timbro: `prima`,
              },
              {
                testo: `questa è la seconda voce`,
                timbro: `seconda`,
              },
            ])
          : null;
    if (n)
      for (
        e.s.extra.voce = n.descrizione;
        await e.p.disegna(Pr(`Prima voce`)),
          await n.di(`questa è la prima voce`),
          await e.p.disegna(Pr(`Seconda voce`)),
          await n.di(`questa è la seconda voce`, `seconda`),
          await e.p.disegna(``),
          await e.p.chiedi(`Due voci`, `Il bambino distingue le due voci?`, [`Sì, continua`, `Fai risentire`]);
      );
    await ei(e, pi[t]);
    let r = Qn(V(`f1c-pratica-${t}`), qr(t).riserva, 4).filter((e) => e.condizione === `due_piu_due`);
    for (let i of [r.find((e) => e.si), r.find((e) => e.tipo === `ignorato`)])
      await Gr(e, (await mi(e, t, n, i, `pratica`, !0)).corretta, pi[t]);
    await ti(e);
    let i = ``;
    for (let r of ui(t, Dr(e)))
      (r.condizione !== i &&
        (i && (await messaggioEsaminatore(e, `Pausa`, `La regola è la stessa.`)), (i = r.condizione)),
        await mi(e, t, n, r, `C`, !1));
  },
  esiti(e) {
    let t = W(e),
      n = (e) => t.filter((t) => t.condizione === e),
      r = n(`due_piu_due`);
    return {
      avvisi: e.config.versione === `completa` ? [] : [`versione breve: indici non interpretabili`],
      indici: [
        {
          nome: `esatte: 2 + 2 da ignorare meno 2 da soli`,
          valore: differenza(G(r), G(n(`due`))),
          ruolo: `primario`,
        },
        {
          nome: `esatte: 2 + 2 da ignorare meno 4 da ricordare`,
          valore: differenza(G(r), G(n(`quattro`))),
          ruolo: `secondario`,
        },
        {
          nome: `falsi «sì» sugli ignorati meno falsi «sì» sui nuovi`,
          valore: differenza(K(r.filter((e) => e.tipo === `ignorato`)), K(r.filter((e) => e.tipo === `nuovo`))),
          ruolo: `secondario`,
        },
        ...[`due`, `quattro`, `due_piu_due`].map((e) => ({
          nome: `risposte esatte, condizione ${e.replaceAll(`_`, ` `)} (quota)`,
          valore: G(n(e)),
          ruolo: `esplorativo`,
        })),
      ],
    };
  },
};
