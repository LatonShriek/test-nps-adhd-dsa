import { H, V, er } from './liste.js';
import { interoCasuale, mescola, serie } from '../statistica.js';

export function tr(e, t, n, r, i, a, o) {
  let s = V(e),
    c = {};
  for (let e of n) {
    c[e] = [];
    let n = 0;
    for (; c[e].length < r;) {
      if (++n > 1e5) throw Error(`sequenze insufficienti a lunghezza ${e}`);
      let r = mescola(s, t).slice(0, e),
        l = r.join(`-`);
      if (o.has(l) || (i && er(r) && n < 5e4)) continue;
      let u = a ? 1 + ((c[e].length + e) % (e - 2)) : null;
      (o.add(l),
        c[e].push({
          elementi: r,
          segnato: u,
        }));
    }
  }
  return c;
}

export function nr(e, t, n, r, i) {
  return mescola(
    e,
    serie(t, (e) => e % 2 == 0),
  ).map((t) => {
    let a = interoCasuale(e, 0, i - 1),
      o = a;
    if (!t) for (; o === a;) o = interoCasuale(e, 0, i - 1);
    return {
      si: t,
      parola: interoCasuale(e, 0, (t ? n : r) - 1),
      forme: [a, o],
    };
  });
}

export const rr = {
  su: [0, -1],
  giu: [0, 1],
  sinistra: [-1, 0],
  destra: [1, 0],
};

export function ir(e, t) {
  let n = (e % 3) + rr[t][0],
    r = Math.floor(e / 3) + rr[t][1];
  return n < 0 || n > 2 || r < 0 || r > 2 ? null : r * 3 + n;
}

export function ar(e, t, n, r, i, a) {
  let o = r ? serie(9, (e) => e) : serie(9, (e) => e + 1),
    s = mescola(
      e,
      serie(n, (e) => [4, 6, 8][e % 3]),
    ),
    c = s.reduce((e, t) => e + t, 0),
    l = r ? [`sostituzione`, `nessun_cambio`, `trasformazione`] : [`sostituzione`, `nessun_cambio`],
    u = Math.round(c / 2),
    d = c - u,
    f = mescola(e, [...serie(u, () => `sostituzione`), ...serie(d, (e) => l[1 + (e % (l.length - 1))])]),
    p = mescola(
      e,
      serie(u, (e) => (e % 2 ? a : i)),
    ),
    m = mescola(
      e,
      serie(c - n, (e) => e % 2 == 0),
    ),
    h = 0,
    g = 0,
    _ = 0,
    v = 0;
  return s.map((n) => {
    let r = mescola(e, o).slice(0, t),
      s = [...r],
      c = interoCasuale(e, 0, t - 1);
    return {
      carico: t,
      iniziali: r,
      passi: serie(n, (n) => {
        let r = null;
        if (n > 0 && ((r = m[h++]), !r)) {
          let n = c;
          c = H(
            e,
            serie(t, (e) => e).filter((e) => e !== n),
          );
        }
        let l = f[g++],
          u = s[c],
          d = u,
          y = null;
        if (l === `trasformazione`) {
          let t = Object.keys(rr).filter((e) => {
            let t = ir(u, e);
            return t !== null && !s.includes(t);
          });
          t.length ? ((y = H(e, t)), (d = ir(u, y))) : (l = `nessun_cambio`);
        }
        return (
          l === `sostituzione` &&
            (d = H(
              e,
              o.filter((e) => !s.includes(e)),
            )),
          (s[c] = d),
          v++,
          {
            legame: c,
            operazione: l,
            stesso: r,
            intervallo: l === `sostituzione` ? p[_++ % p.length] : v % 2 ? a : i,
            direzione: y,
            prima: u,
            dopo: d,
          }
        );
      }),
      finali: s,
    };
  });
}

export const or = (e) => e.split(` `);
