import { indiciSegnale, interoCasuale, mediana, mescola } from '../statistica.js';
import { CASELLE_NBACK } from './a3-griglia.js';
import { proveValide } from '../origine.js';

export function generaBlocco(e, t, n, r) {
  let i = new Set(
      mescola(
        e,
        Array.from(
          {
            length: n,
          },
          (e, t) => t,
        ),
      ).slice(0, r),
    ),
    a = t === 0 ? CASELLE_NBACK[interoCasuale(e, 0, 7)] : null,
    o = [],
    s = [];
  for (let r = 0; r < t + n; r++) {
    let n = r >= t && i.has(r - t),
      c = t === 0 ? a : r >= t ? o[r - t] : null,
      l = CASELLE_NBACK.filter((e) => e !== c);
    (o.push(n ? c : l[interoCasuale(e, 0, l.length - 1)]), s.push(n));
  }
  return {
    n: t,
    posizioni: o,
    bersaglio: s,
    avvio: t,
    posizione0: a,
  };
}

export const carichiPerEta = (e) => (e <= 8 ? [0, 1] : [1, 2]);

export function indiciCarico(e, t) {
  let n = proveValide(e).filter((e) => e.carico === t && !e.avvio),
    r = n.filter((e) => e.bersaglio),
    i = n.filter((e) => !e.bersaglio),
    a = r.filter((e) => e.risposto).length,
    o = i.filter((e) => e.risposto).length;
  return {
    n: n.length,
    bersagli: r.length,
    nonBersagli: i.length,
    hit: a,
    falsi: o,
    omissioni: r.length - a,
    ...indiciSegnale(a, r.length, o, i.length),
    rt: mediana(r.filter((e) => e.risposto).map((e) => Number(e.rt_ms))),
  };
}

export const regolaNback = (e, t) =>
  e === 0
    ? `Tocca «Uguale» ogni volta che il quadrato bianco compare nella casella ${NOMI_CASELLE[t]}. Altrimenti non toccare nulla.`
    : e === 1
      ? `Tocca «Uguale» quando il quadrato bianco è nella stessa casella della volta subito prima. Altrimenti non toccare nulla.`
      : `Tocca «Uguale» quando il quadrato bianco è nella stessa casella di ${e} volte prima. Altrimenti non toccare nulla.`;

export const NOMI_CASELLE = {
  0: `in alto a sinistra`,
  1: `in alto al centro`,
  2: `in alto a destra`,
  3: `a metà, a sinistra`,
  5: `a metà, a destra`,
  6: `in basso a sinistra`,
  7: `in basso al centro`,
  8: `in basso a destra`,
};
