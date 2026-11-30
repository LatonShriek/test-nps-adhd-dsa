import { coefficienteVariazione, differenza, elencoNumeri, media, mescola, quota, serie } from '../statistica.js';
import { proveValide } from '../origine.js';

export function ordineAttese(e, t, n, r = 3e3) {
  let i = t.flatMap((e) => serie(n, () => e)),
    a = (i.length - 1) / t.length ** 2,
    o = i,
    s = 1 / 0;
  for (let n = 0; n < r; n++) {
    let n = mescola(e, i),
      r = new Map();
    for (let e = 1; e < n.length; e++) {
      let t = `${n[e - 1]}>${n[e]}`;
      r.set(t, (r.get(t) ?? 0) + 1);
    }
    let c = t.flatMap((e) => t.map((t) => (r.get(`${e}>${t}`) ?? 0) - a)).reduce((e, t) => e + t * t, 0);
    c < s && ((s = c), (o = n));
  }
  return o;
}

export const categoriaRisposta = (e, t, n, r, i) =>
  t > 0 || (e !== null && e < i)
    ? `anticipazione`
    : e === null
      ? `omissione`
      : n === r
        ? `corretta`
        : `errore di scelta`;

export function indiciPreparazione(e) {
  let t = proveValide(e),
    n = (e) => e.categoria === `corretta`,
    r = (e) => media(t.filter((t) => n(t) && e(t)).map((e) => Number(e.rt_ms))),
    i = (e) => quota(t.filter((t) => t.categoria === e).length, t.length),
    a = elencoNumeri(e.config, `attese`),
    o = Math.min(...a),
    s = Math.max(...a);
  return {
    effettoFP: differenza(
      r((e) => e.attesa_ms === o),
      r((e) => e.attesa_ms === s),
    ),
    sequenziale: differenza(
      r((e) => e.precedente_ms === s),
      r((e) => e.precedente_ms === o),
    ),
    // Vallesi et al., 2016: nell'ADHD la dipendenza dall'attesa precedente è più marcata alle attese brevi.
    sequenzialeCorta: differenza(
      r((e) => e.attesa_ms === o && e.precedente_ms === s),
      r((e) => e.attesa_ms === o && e.precedente_ms === o),
    ),
    anticipazioni: i(`anticipazione`),
    omissioni: i(`omissione`),
    errori: i(`errore di scelta`),
    cv: coefficienteVariazione(t.filter(n).map((e) => Number(e.rt_ms))),
    perAttesa: a.map((e) => ({
      a: e,
      n: t.filter((t) => n(t) && t.attesa_ms === e).length,
      m: r((t) => t.attesa_ms === e),
    })),
  };
}
