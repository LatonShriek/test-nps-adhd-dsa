import { CASELLE_NBACK, LATO_CASELLA, origineCasella } from '../domain/prove/a3-griglia.js';
import { STIMOLI } from '../ui/stimoli.js';
import { dosePratica, eseguiProva, messaggioEsaminatore } from './svolgimento.js';
import { carichiPerEta, generaBlocco, indiciCarico, regolaNback } from '../domain/prove/a3.js';
import { unTasto } from '../ui/palco.js';
import { numero, proveValide } from '../domain/origine.js';
import { quota } from '../domain/statistica.js';

export const disegnaGriglia = () =>
  CASELLE_NBACK.map((e) => {
    let t = origineCasella(e);
    return `<rect x="${t.x + 1}" y="${t.y + 1}" width="22" height="22" rx="2" fill="none" stroke="#7b8494" stroke-width=".6"/>`;
  }).join(``);

export const disegnaBersaglio = (e) => {
  let t = origineCasella(e);
  return disegnaGriglia() + STIMOLI.quadrato(t.x + LATO_CASELLA / 2, t.y + LATO_CASELLA / 2, 7);
};

export async function eseguiBlocco(e, t, n, r) {
  let i = e.s.config,
    a = e.p;
  (await messaggioEsaminatore(e, r ? `Prova di esempio` : `Pronti?`, regolaNback(t.n, t.posizione0), `Inizia`),
    await o());
  async function o() {
    for (let o = 0; o < t.posizioni.length; o++) {
      let s = o < t.avvio,
        c = await eseguiProva(
          e,
          n,
          r,
          {
            carico: t.n,
            n_prova: o + 1,
            posizione: t.posizioni[o],
            bersaglio: t.bersaglio[o],
            avvio: s,
          },
          async () => {
            await a.disegna(disegnaGriglia());
            let e = a.tasti(unTasto(`uguale`, `Uguale`));
            await a.pausa(150);
            let n = await a.disegna(disegnaBersaglio(t.posizioni[o])),
              r = e.raccogli(n, numero(i, `stimolo`) + numero(i, `pausa`));
            r.catch(() => {});
            let s = await a.fino(n, numero(i, `stimolo`));
            (await a.disegna(disegnaGriglia()), await a.fino(n, numero(i, `stimolo`) + numero(i, `pausa`) - 150));
            let c = await r;
            return (
              e.togli(),
              {
                risposto: c.scelta !== null,
                rt_ms: c.rt === null ? null : Math.round(c.rt),
                tipo_input: c.tipo,
                durata_stimolo_ms: Math.round(s - n),
                tocchi_extra: c.extra,
                tocchi_precoci: c.precoci,
              }
            );
          },
        );
      r && !s ? a.messaggio(c.risposto === t.bersaglio[o] ? `Giusto` : `Non era così`) : a.messaggio(``);
    }
    a.messaggio(``);
  }
}

export const compitoA3 = {
  id: `a3`,
  codice: `A3`,
  gruppo: `protocollo`,
  nome: `n-back spaziale`,
  misura: `Aggiornamento in memoria di lavoro`,
  versione: `a3-0.2-provvisoria`,
  eta: [6, 17],
  risposta: `tempo`,
  consegna: `Comparirà un quadrato bianco in una delle caselle. Le regole saranno spiegate prima di ogni parte.`,
  campi: () => [
    {
      id: `stimolo`,
      nome: `Quadrato visibile (ms)`,
      valore: 500,
      origine: [`PDF`],
    },
    {
      id: `pausa`,
      nome: `Pausa dopo il quadrato (ms)`,
      valore: 1500,
      origine: [`PDF`],
    },
    {
      id: `scorate`,
      nome: `Prove valutate per blocco`,
      valore: 20,
      origine: [`PDF`],
    },
    {
      id: `bersagli`,
      nome: `Bersagli per blocco`,
      valore: 6,
      origine: [`PDF`],
    },
    {
      id: `blocchi`,
      nome: `Blocchi per carico`,
      valore: 3,
      origine: [`PDF`],
    },
    {
      id: `soglia3`,
      nome: `d′ al 2-back per proporre il 3-back (dai 12 anni)`,
      valore: 1.5,
      origine: [`PDF`],
    },
  ],
  parametri: [
    {
      nome: `Griglia`,
      valore: `3×3 senza centro; casella 24 mm`,
      origine: [`PDF`, `C`],
      nota: `la misura è una scelta`,
    },
    {
      nome: `Tempi`,
      valore: `quadrato 500 ms, pausa 1500 ms (prova di 2 s)`,
      origine: [`PDF`],
    },
    {
      nome: `Blocchi`,
      valore: `20 prove valutate più n di avvio, 30% bersagli, 3 blocchi per carico alternati`,
      origine: [`PDF`],
    },
    {
      nome: `Carico per età`,
      valore: `6–8 anni: 0 e 1-back; dai 9: 1 e 2-back`,
      origine: [`D3`],
      nota: `la scheda A3 del PDF indica 6–7 anni e «da 8»; la tabella per fasce indica 6–8`,
    },
    {
      nome: `3-back`,
      valore: `dai 12 anni se d′ al 2-back > 1,5 (sulle prove dei 3 blocchi riunite); 3 blocchi in coda`,
      origine: [`PDF`, `C`],
    },
    {
      nome: `Pratica`,
      valore: `per ogni carico: 2 blocchi da 10 (6–8 anni) o 1 da 10, con riscontro`,
      origine: [`PDF`, `C`],
    },
    {
      nome: `d′ e criterio`,
      valore: `H=(hit+0,5)/(bersagli+1); F=(falsi+0,5)/(non bersagli+1)`,
      origine: [`PDF`],
    },
    {
      nome: `Esche (n±1)`,
      valore: `non controllate: possono capitare per caso`,
      origine: [`C`],
      nota: `il protocollo non le specifica`,
    },
    {
      nome: `Software`,
      valore: `riscritto da zero; TracciaN non è stato riusato`,
      origine: [`C`],
    },
  ],
  mancante: [`Il protocollo non dice se contare e bilanciare le prove-esca.`],
  async esegui(e) {
    let t = e.s.etaAnni,
      n = e.s.config,
      [r, i] = carichiPerEta(t),
      a = dosePratica(t),
      o = new Set(),
      s = async (t, r) => {
        if (!o.has(t)) {
          o.add(t);
          for (let n = 0; n < a.blocchi; n++)
            await eseguiBlocco(e, generaBlocco(e.caso, t, a.prove, 3), `pratica-${t}back-${n + 1}`, !0);
        }
        await eseguiBlocco(
          e,
          generaBlocco(e.caso, t, numero(n, `scorate`), numero(n, `bersagli`)),
          `${t}back-${r}`,
          !1,
        );
      };
    for (let e = 1; e <= numero(n, `blocchi`); e++) (await s(r, e), await s(i, e));
    if (t >= 12) {
      let t = indiciCarico(e.s, 2).d;
      if (((e.s.extra.d2_per_3back = t), t !== null && t > numero(n, `soglia3`)))
        for (let e = 1; e <= numero(n, `blocchi`); e++) await s(3, e);
    }
  },
  esiti(e) {
    let t = [],
      n = [],
      r = [0, 1, 2, 3].filter((t) => proveValide(e).some((e) => e.carico === t)),
      i = 0,
      a = 0;
    for (let n of r) {
      let r = indiciCarico(e, n);
      ((i += r.omissioni),
        (a += r.bersagli),
        t.push(
          {
            nome: `d′ ${n}-back`,
            valore: r.d,
            ruolo: `primario`,
          },
          {
            nome: `criterio c ${n}-back`,
            valore: r.c,
          },
          {
            nome: `hit / bersagli ${n}-back`,
            valore: `${r.hit}/${r.bersagli}`,
          },
          {
            nome: `falsi allarmi / non bersagli ${n}-back`,
            valore: `${r.falsi}/${r.nonBersagli}`,
          },
          {
            nome: `mediana TR dei hit ${n}-back`,
            valore: r.rt,
            unita: `ms`,
          },
          {
            nome: `omissioni ${n}-back`,
            valore: r.omissioni,
          },
        ));
    }
    if (r.includes(1) && r.includes(2)) {
      let n = indiciCarico(e, 1).d,
        r = indiciCarico(e, 2).d;
      t.push({
        nome: `costo del carico d′(1) − d′(2) [D4]`,
        valore: n === null || r === null ? null : n - r,
        ruolo: `primario`,
      });
    }
    if (r.length) {
      let t = indiciCarico(e, r[0]).d;
      t !== null && t <= 0 && n.push(`d′ non superiore a 0 al carico più basso`);
    }
    let o = quota(i, a);
    return (
      o !== null && o > 0.3 && n.push(`oltre il 30% di bersagli mancati`),
      {
        indici: t,
        avvisi: n,
      }
    );
  },
};
