import { elencoNumeri, mescola, quota, serie } from '../statistica.js';
import { proveValide } from '../origine.js';

export const generaProveAttesa = (e, t, n) =>
  mescola(
    e,
    t.flatMap((e) =>
      serie(n, (t) => ({
        attesa: e,
        subitoA: t % 2 ? `destra` : `sinistra`,
      })),
    ),
  );

export function areaSottoCurva(e) {
  if (e.length < 2) return null;
  let t = [...e].sort((e, t) => e.x - t.x),
    n = t.at(-1).x;
  return t.slice(1).reduce((e, r, i) => e + (((r.x - t[i].x) / n) * (r.y + t[i].y)) / 2, 0);
}

export function scelteRitardate(e) {
  return elencoNumeri(e.config, `attese`).map((t) => {
    let n = proveValide(e).filter((e) => e.attesa_s === t);
    return {
      attesa: t,
      n: n.length,
      q: quota(n.filter((e) => e.scelta === `dopo`).length, n.length),
    };
  });
}
