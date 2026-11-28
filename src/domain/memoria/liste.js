import { generatoreCasuale, interoCasuale, mescola, serie } from '../statistica.js';

export const Jn = (e) => {
  let t = 0x811c9dc5;
  for (let n of e) ((t ^= n.charCodeAt(0)), (t = Math.imul(t, 16777619)));
  return t >>> 0;
};

export const V = (e) => generatoreCasuale(Jn(`ricerca-1:${e}`));

export const H = (e, t) => {
  if (!t.length) throw Error(`lista vuota`);
  return t[Math.floor(e() * t.length)];
};

export const Yn = [`ultimo`, `precedente`, `recente`, `non_recente`];

export function Xn(e, t, n, r, i, a) {
  let o = [],
    s = [...i],
    c = n.reduce((e, t) => e + t * 4 * r, 0),
    l = [],
    u = [],
    d = new Map(),
    f = 0;
  for (let p of n) {
    let n = [
      `avvio`,
      ...mescola(
        e,
        Yn.flatMap((e) => serie(r, () => e)),
      ),
    ];
    for (let r of n) {
      f++;
      let n;
      if (a)
        n = mescola(
          e,
          mescola(
            e,
            t.filter((e) => !l.includes(e)),
          )
            .sort((e, t) => (d.get(e) ?? -99) - (d.get(t) ?? -99))
            .slice(0, Math.max(p + 6, 12)),
        ).slice(0, p);
      else {
        let i = 0;
        do if (((n = mescola(e, t).slice(0, p)), ++i > 1e3)) throw Error(`serie spaziale non costruibile`);
        while (r === `recente` && !l.some((e) => !n.includes(e)));
      }
      let m = r === `ultimo` ? p - 1 : r === `precedente` ? interoCasuale(e, 0, p - 2) : null;
      if (s.length && r !== `avvio`) {
        let t = Math.min(Math.ceil(s.length / Math.max(1, c / p)), p - 1, s.length),
          r = mescola(
            e,
            serie(p, (e) => e).filter((e) => e !== m),
          ).slice(0, t);
        for (let e of r) n[e] = s.shift();
      }
      r !== `avvio` && (c -= p);
      let h;
      if (r === `avvio`) h = n[p - 1];
      else if (m !== null) h = n[m];
      else if (r === `recente`)
        h = H(
          e,
          l.filter((e) => !n.includes(e) && !i.includes(e)),
        );
      else {
        let r = new Set([...n, ...l, ...(a ? u : [])]),
          i = t.filter((e) => !r.has(e));
        h = a
          ? H(
              e,
              mescola(e, i)
                .sort((e, t) => (d.get(e) ?? -99) - (d.get(t) ?? -99))
                .slice(0, 10),
            )
          : H(e, i);
      }
      o.push({
        carico: p,
        tipo: r,
        studio: n,
        sonda: h,
        si: m !== null || r === `avvio`,
        posizione: r === `avvio` ? p - 1 : m,
      });
      for (let e of n) d.set(e, f);
      (d.set(h, f), (u = l), (l = n));
    }
  }
  return o;
}

export function Zn(e, t, n, r, i) {
  return r.flatMap((r) =>
    mescola(
      e,
      Object.keys(i).flatMap((e) => serie(i[e], () => e)),
    ).map((i) => {
      let a = mescola(e, t).slice(0, r),
        o = mescola(e, n).slice(0, r),
        s = a.map((e, t) => [e, o[t]]),
        c = interoCasuale(e, 0, r - 1),
        l = s[c];
      return (
        i === `nuovo` &&
          (l = [
            a[c],
            H(
              e,
              n.filter((e) => !o.includes(e)),
            ),
          ]),
        i === `esca` && (l = [a[c], o[(c + interoCasuale(e, 1, r - 1)) % r]]),
        {
          carico: r,
          tipo: i,
          coppie: s,
          sonda: l,
        }
      );
    }),
  );
}

export function Qn(e, t, n) {
  let r = [],
    i = [];
  for (let a of [`due`, `quattro`, `due_piu_due`]) {
    let o = Math.floor(n / 2),
      s = a === `due_piu_due` ? Math.floor(n / 4) : 0,
      c = mescola(e, [...serie(o, () => `si`), ...serie(s, () => `ignorato`), ...serie(n - o - s, () => `nuovo`)]);
    for (let n of c) {
      let o = a === `due` ? 2 : 4,
        s = t.filter((e) => !i.includes(e)),
        c = mescola(e, s.length >= o ? s : t).slice(0, o),
        l = a === `due_piu_due` ? mescola(e, [!0, !0, !1, !1]) : c.map(() => !0),
        u = c.map((e, t) => ({
          x: e,
          ricorda: l[t],
        })),
        d =
          n === `si`
            ? H(
                e,
                u.filter((e) => e.ricorda),
              ).x
            : n === `ignorato`
              ? H(
                  e,
                  u.filter((e) => !e.ricorda),
                ).x
              : H(
                  e,
                  t.filter((e) => !c.includes(e) && !i.includes(e)).length
                    ? t.filter((e) => !c.includes(e) && !i.includes(e))
                    : t.filter((e) => !c.includes(e)),
                );
      (r.push({
        condizione: a,
        tipo: n,
        studio: u,
        sonda: d,
        si: n === `si`,
      }),
        (i = c));
    }
  }
  return r;
}

export const $n = (e) =>
  e.segnato === null ? [...e.elementi] : [...e.elementi.filter((t, n) => n !== e.segnato), e.elementi[e.segnato]];

export const er = (e) => e.some((t, n) => n > 0 && Math.abs(t - e[n - 1]) === 1);
