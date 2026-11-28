import { differenza, mescola, quota, serie } from '../statistica.js';
import { proveValide } from '../origine.js';

export const COPPIE_B3 = [
  [`A`, `B`, 0.8],
  [`C`, `D`, 0.7],
  [`E`, `F`, 0.6],
];

export function bloccoApprendimento(e, t) {
  return mescola(
    e,
    COPPIE_B3.flatMap(([n, r, i]) => {
      let a = mescola(
          e,
          serie(t, (e) => (e < Math.round(t * i) ? n : r)),
        ),
        o = mescola(
          e,
          serie(t, (e) => e % 2 == 0),
        );
      return serie(t, (e) => ({
        coppia: n + r,
        sinistra: o[e] ? n : r,
        destra: o[e] ? r : n,
        vince: a[e],
      }));
    }),
  );
}

export function bloccoTest(e) {
  let t = (e, t, n, r) =>
      serie(r, (r) => ({
        tipo: e,
        coppia: t + n,
        sinistra: r % 2 ? n : t,
        destra: r % 2 ? t : n,
      })),
    n = (e) =>
      [`C`, `D`, `E`, `F`].flatMap((n, r) =>
        t(`nuove-${e}`, e, n, 3).map((e, t) =>
          (r + t) % 2
            ? {
                ...e,
                sinistra: e.destra,
                destra: e.sinistra,
              }
            : e,
        ),
      );
  return mescola(e, [...n(`A`), ...n(`B`), ...COPPIE_B3.flatMap(([e, n]) => t(`viste`, e, n, 4))]);
}

export function indiciApprendimento(e) {
  let t = proveValide(e),
    n = t.filter((e) => e.tipo === `apprendimento`),
    r = [...new Set(n.map((e) => e.blocco))].map((e) => {
      let t = n.filter((t) => t.blocco === e);
      return {
        blocco: e,
        acc: quota(t.filter((e) => [`A`, `C`, `E`].includes(String(e.scelta))).length, t.length),
        ab: quota(
          t.filter((e) => e.coppia === `AB` && e.scelta === `A`).length,
          t.filter((e) => e.coppia === `AB`).length,
        ),
      };
    }),
    i = t.filter((e) => e.tipo === `nuove-A`),
    a = t.filter((e) => e.tipo === `nuove-B`),
    o = quota(i.filter((e) => e.scelta === `A`).length, i.length),
    s = quota(a.filter((e) => e.scelta !== `B`).length, a.length),
    c = 0,
    l = 0,
    u = 0,
    d = 0;
  for (let e of [`AB`, `CD`, `EF`]) {
    let t = n.filter((t) => t.coppia === e);
    for (let e = 1; e < t.length; e++)
      t[e - 1].premio ? (l++, t[e].scelta === t[e - 1].scelta && c++) : (d++, t[e].scelta !== t[e - 1].scelta && u++);
  }
  return {
    blocchi: r,
    scegliA: o,
    evitaB: s,
    asimmetria: differenza(o, s),
    winStay: quota(c, l),
    loseShift: quota(u, d),
  };
}
