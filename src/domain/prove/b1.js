import { coefficienteVariazione, differenza, indiciSegnale, media, mescola, quota, serie, tempiAmmessi } from '../statistica.js';
import { proveValide } from '../origine.js';

export function percentile(e, t) {
  if (!e.length) return null;
  let n = [...e].sort((e, t) => e - t),
    r = (n.length - 1) * t,
    i = Math.floor(r);
  return n[i] + ((n[i + 1] ?? n[i]) - n[i]) * (r - i);
}

export const sequenzaGoNoGo = (e, t, n) => mescola(e, [...serie(t, () => !0), ...serie(n, () => !1)]);

export const ordineBlocchi = (e) =>
  e() < 0.5 ? [`neutro`, `premio`, `premio`, `neutro`] : [`premio`, `neutro`, `neutro`, `premio`];

export function indiciCondizione(e, t) {
  let n = proveValide(e).filter((e) => e.condizione === t),
    r = n.filter((e) => e.go),
    i = n.filter((e) => !e.go),
    a = r.filter((e) => e.risposto).map((e) => Number(e.rt_ms)),
    o = i.filter((e) => e.risposto).length;
  return {
    commissioni: quota(o, i.length),
    omissioni: quota(r.length - a.length, r.length),
    cv: coefficienteVariazione(tempiAmmessi(a)),
    premiati: quota(r.filter((e) => e.premio).length, r.length),
    d: indiciSegnale(a.length, r.length, o, i.length).d,
    c: indiciSegnale(a.length, r.length, o, i.length).c,
    nogo: i.length,
    blocchi: new Set(n.map((e) => e.blocco)).size,
  };
}

export function rallentamentoDopoErrore(e) {
  let t = proveValide(e),
    n = [],
    r = [];
  for (let e = 1; e < t.length; e++) {
    let i = t[e - 1],
      a = t[e];
    i.blocco === a.blocco && a.go && a.risposto && tempiAmmessi([Number(a.rt_ms)]).length && (i.corretta ? r : n).push(Number(a.rt_ms));
  }
  return differenza(media(n), media(r));
}
