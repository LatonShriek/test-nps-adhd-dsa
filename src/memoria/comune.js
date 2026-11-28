import { Fr, Nr, Pr, gr } from './materiale.js';
import { J, Rr } from '../domain/memoria/comune.js';
import { dueTasti } from '../ui/palco.js';
import { STIMOLI } from '../ui/stimoli.js';
import { Mr } from '../domain/memoria/materiale.js';
import { eseguiProva, messaggioEsaminatore } from '../tasks/svolgimento.js';

export async function Ir(e, t, n, r) {
  let i = await e.p.disegna(``);
  await e.p.pausa(600);
  for (let [a, o] of t.entries())
    ((i = await e.p.disegna(o)),
      await e.p.fino(i, r),
      await e.p.disegna(``),
      await e.p.pausa(a === t.length - 1 ? 1e3 : Math.max(0, n - r)));
}

export async function Lr(e, t, n, r) {
  (await e.p.disegna(Fr()), await e.p.pausa(600));
  let i = [],
    a = 0;
  for (let [o, s] of n.entries()) {
    let c = performance.now(),
      l = await t.di(s.testo, s.timbro ?? `prima`);
    (i.push(Math.round(l.inizio)), s.dopo !== void 0 && (await t.di(s.dopo, s.timbro ?? `prima`)));
    let u = performance.now() - c;
    (u > r && a++, await e.p.pausa(o === n.length - 1 ? 1e3 : Math.max(150, r - u)));
  }
  return {
    tempi: i,
    troppoLunghi: a,
  };
}

export const zr = (e = `Sì`, t = `No`) => Rr(dueTasti([`si`, e], [`no`, t]));

export async function Br(e, t, n = zr()) {
  let r = e.p.tasti(n),
    i = await e.p.disegna(t),
    a = await r.raccogli(i, null);
  return (await e.p.pausa(250), r.togli(), await e.p.disegna(``), a);
}

export async function Vr(e, t, n, r, i = zr()) {
  let a = e.p.tasti(i);
  await e.p.disegna(Pr(r, 40, 11));
  let o = 0;
  for (let e of n) o = (await t.di(e)).fine;
  let s = await a.raccogli(o, null);
  return (await e.p.pausa(250), a.togli(), await e.p.disegna(``), s);
}

export async function Hr(e, t, n, r) {
  let i = ``,
    a = 0,
    o = null,
    s = r ?? performance.now();
  for (;;) {
    let r = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((e, t) => ({
      id: String(e),
      etichetta: String(e),
      x: 52 + (t % 3) * 33,
      y: 28 + Math.floor(t / 3) * 24,
      l: 30,
      a: 21,
      classe: `numero`,
    }));
    n === null &&
      r.push(
        ...Rr([
          {
            id: `cancella`,
            etichetta: `Cancella`,
            x: 8,
            y: 100,
            l: 40,
            a: 18,
          },
          {
            id: `fatto`,
            etichetta: `Fatto`,
            x: 152,
            y: 100,
            l: 40,
            a: 18,
          },
        ]),
      );
    let c = e.p.tasti(r),
      l = await e.p.disegna(STIMOLI.testo(100, 9, t, 7) + STIMOLI.testo(100, 20, [...i].join(` `), 9)),
      u = await c.raccogli(l, null);
    if ((await e.p.pausa(120), c.togli(), u.scelta === `fatto`)) break;
    if (u.scelta === `cancella`) i && ((i = i.slice(0, -1)), a++);
    else if (((o ??= l + (u.rt ?? 0) - s), i.length < 12 && (i += u.scelta), n !== null && i.length >= n)) break;
  }
  return (
    await e.p.disegna(``),
    {
      cifre: i,
      primo: o,
      cancellazioni: a,
    }
  );
}

export async function Ur(e, t) {
  let n = [],
    r = 0;
  for (;;) {
    let i = Mr.map((e, t) => ({
      id: `q${t}`,
      etichetta: `quadrato ${t}`,
      x: e.x - e.lato / 2,
      y: e.y - e.lato / 2,
      l: e.lato,
      a: e.lato,
      classe: `zona`,
    }));
    i.push(
      ...Rr([
        {
          id: `ricomincio`,
          etichetta: `Ricomincio`,
          x: 8,
          y: 94,
          l: 50,
          a: 22,
        },
        {
          id: `fatto`,
          etichetta: `Fatto`,
          x: 142,
          y: 94,
          l: 50,
          a: 22,
        },
      ]),
    );
    let a = e.p.tasti(i),
      o = await e.p.disegna(Nr() + STIMOLI.testo(100, 105, t, 7)),
      s = await a.raccogli(o, null);
    if ((await e.p.pausa(150), a.togli(), s.scelta === `fatto`)) break;
    s.scelta === `ricomincio` ? n.length && ((n = []), r++) : n.push(Number(s.scelta.slice(1)));
  }
  return (
    await e.p.disegna(``),
    {
      risposta: n,
      ricomincio: r,
    }
  );
}

export const Gr = async (e, t, n) => {
  await e.p.chiedi(t ? `Giusto` : `Non era così`, t ? `Bene.` : `Rileggi la regola: «${n}»`, [`Avanti`]);
};

export const Yr = (e, t) => gr(e, 100, 40, 24, t);

export const Xr = (e, t, n) =>
  e === `oggetti`
    ? Yr(t, n)
    : Nr([
        {
          i: t,
          colore: n,
        },
      ]);

export const Zr = (e) => STIMOLI.testo(100, 100, e, 7);

export async function $r(e, t, n, r, i, a) {
  return eseguiProva(
    e,
    i,
    a,
    {
      materiale: t,
      carico: r.carico,
      tipo: r.tipo,
      studio: r.studio.map((e) => (t === `verbale` ? J[e] : e)).join(` `),
      sonda: t === `verbale` ? J[r.sonda] : r.sonda,
      attesa: r.si ? `si` : `no`,
      posizione: r.posizione === null ? null : r.posizione + 1,
    },
    async () => {
      let i = {},
        a;
      if (n) {
        let t = await Lr(
          e,
          n,
          r.studio.map((e) => ({
            testo: J[e],
          })),
          2e3,
        );
        ((i = {
          inizi_ms: t.tempi.join(` `),
          elementi_oltre_il_ritmo: t.troppoLunghi,
        }),
          (a = await Vr(e, n, [J[r.sonda]], `C’era?`)));
      } else
        (await Ir(
          e,
          r.studio.map((e) => Xr(t, e)),
          2e3,
          1e3,
        ),
          (a = await Br(e, Xr(t, r.sonda) + Zr(`C’era?`))));
      return {
        ...i,
        risposta: a.scelta,
        corretta: (a.scelta === `si`) === r.si,
        tr_ms: a.rt === null ? null : Math.round(a.rt),
        tocchi_precoci: a.precoci,
      };
    },
  );
}

export async function ei(e, t) {
  await messaggioEsaminatore(e, `Regola`, `Leggi al bambino: «${t}»`, `Vai agli esempi`);
}
