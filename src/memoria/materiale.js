import { pr } from '../domain/memoria/materiale.js';

export function _r(e, t, n, r) {
  let i = pr[[0, 1, 2, 3][e]].hex,
    a = `data-simbolo="${e}"`;
  return e === 0
    ? `<circle ${a} cx="${t}" cy="${n}" r="${r * 0.85}" fill="${i}"/>`
    : e === 1
      ? `<polygon ${a} points="${t},${n - r} ${t + r},${n + r * 0.75} ${t - r},${n + r * 0.75}" fill="${i}"/>`
      : e === 2
        ? `<path ${a} d="M${t - r} ${n}h${2 * r}M${t} ${n - r}v${2 * r}" stroke="${i}" stroke-width="${r * 0.55}" fill="none"/>`
        : `<polygon ${a} points="${t},${n - r} ${t + r * 0.75},${n} ${t},${n + r} ${t - r * 0.75},${n}" fill="${i}"/>`;
}
