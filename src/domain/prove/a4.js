import { coefficienteVariazione, deviazioneStandard, media, mescola, quota, serie, tempiAmmessi } from '../statistica.js';
import { numero, proveValide } from '../origine.js';

export function generaProveStop(e, t, n) {
  let r = (t) =>
    mescola(
      e,
      serie(t, (e) => (e % 2 ? `destra` : `sinistra`)),
    );
  return mescola(e, [
    ...r(t).map((e) => ({
      stop: !1,
      verso: e,
    })),
    ...r(n).map((e) => ({
      stop: !0,
      verso: e,
    })),
  ]);
}

export const aggiornaRitardoStop = (e, t, n, r, i) => Math.min(i, Math.max(r, e + (t ? n : -n)));

export function calcolaSsrt(e, t, n, r) {
  let i = e.filter((e) => e !== null);
  if (!i.length || !t || !r.length)
    return {
      ssrt: null,
      pRisposta: null,
      rango: null,
      tr: null,
    };
  let a = Math.max(...i),
    o = e.map((e) => e ?? a).sort((e, t) => e - t),
    s = n / t,
    c = Math.min(o.length, Math.max(1, Math.ceil(s * o.length - 1e-9))),
    l = o[c - 1];
  return {
    ssrt: l - media(r),
    pRisposta: s,
    rango: c,
    tr: l,
  };
}

export function indiciStop(e) {
  let t = proveValide(e),
    n = t.filter((e) => !e.stop),
    r = t.filter((e) => e.stop),
    i = n.map((e) => (e.rt_ms === null ? null : Number(e.rt_ms))),
    a = r.filter((e) => e.rt_ms !== null),
    o = calcolaSsrt(
      i,
      r.length,
      a.length,
      r.map((e) => Number(e.ssd_ms)),
    ),
    s = tempiAmmessi(n.filter((e) => e.corretta).map((e) => Number(e.rt_ms))),
    c = i.filter((e) => e !== null);
  return {
    ...o,
    go: n.length,
    stop: r.length,
    mediaGo: media(s),
    dsGo: deviazioneStandard(s),
    cvGo: coefficienteVariazione(s),
    omissioni: quota(n.filter((e) => e.rt_ms === null).length, n.length),
    erroriScelta: quota(n.filter((e) => e.rt_ms !== null && !e.corretta).length, n.length),
    ssdMedio: media(r.map((e) => Number(e.ssd_ms))),
    mediaStopFalliti: media(a.map((e) => Number(e.rt_ms))),
    mediaGoRisposti: media(c),
    alLimite: quota(
      r.filter((t) => t.ssd_ms === numero(e.config, `ssdMin`) || t.ssd_ms === numero(e.config, `ssdMax`)).length,
      r.length,
    ),
  };
}
