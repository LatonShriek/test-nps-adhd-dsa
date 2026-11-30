export const elencoNumeri = (e, t) =>
  String(e[t])
    .split(/[ ,;]+/)
    .filter(Boolean)
    .map(Number);

export function generatoreCasuale(e) {
  let t = e >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let e = t;
    return (
      (e = Math.imul(e ^ (e >>> 15), e | 1)),
      (e ^= e + Math.imul(e ^ (e >>> 7), e | 61)),
      ((e ^ (e >>> 14)) >>> 0) / 4294967296
    );
  };
}

export const interoCasuale = (e, t, n) => t + Math.floor(e() * (n - t + 1));

export function mescola(e, t) {
  let n = [...t];
  for (let t = n.length - 1; t > 0; t--) {
    let r = Math.floor(e() * (t + 1));
    [n[t], n[r]] = [n[r], n[t]];
  }
  return n;
}

export const serie = (e, t) =>
  Array.from(
    {
      length: e,
    },
    (e, n) => t(n),
  );

export const media = (e) => (e.length ? e.reduce((e, t) => e + t, 0) / e.length : null);

export function mediana(e) {
  if (!e.length) return null;
  let t = [...e].sort((e, t) => e - t),
    n = t.length >> 1;
  return t.length % 2 ? t[n] : (t[n - 1] + t[n]) / 2;
}

export function deviazioneStandard(e) {
  if (e.length < 2) return null;
  let t = media(e);
  return Math.sqrt(e.reduce((e, n) => e + (n - t) ** 2, 0) / (e.length - 1));
}

export const coefficienteVariazione = (e) => {
  let t = deviazioneStandard(e),
    n = media(e);
  return t === null || !n ? null : t / n;
};

export const quota = (e, t) => (t ? e / t : null);

export const differenza = (e, t) => (e === null || t === null ? null : e - t);

export function inversaNormale(e) {
  if (!(e > 0 && e < 1)) throw Error(`probabilità fuori da (0,1)`);
  let t = [
      -39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716,
      2.506628277459239,
    ],
    n = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
    r = [
      -0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968,
      2.938163982698783,
    ],
    i = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416],
    a = (e) =>
      (((((r[0] * e + r[1]) * e + r[2]) * e + r[3]) * e + r[4]) * e + r[5]) /
      ((((i[0] * e + i[1]) * e + i[2]) * e + i[3]) * e + 1);
  if (e < 0.02425) return a(Math.sqrt(-2 * Math.log(e)));
  if (e > 0.97575) return -a(Math.sqrt(-2 * Math.log(1 - e)));
  let o = e - 0.5,
    s = o * o;
  return (
    ((((((t[0] * s + t[1]) * s + t[2]) * s + t[3]) * s + t[4]) * s + t[5]) * o) /
    (((((n[0] * s + n[1]) * s + n[2]) * s + n[3]) * s + n[4]) * s + 1)
  );
}

export function indiciSegnale(e, t, n, r) {
  if (!t || !r)
    return {
      d: null,
      c: null,
    };
  let i = inversaNormale((e + 0.5) / (t + 1)),
    a = inversaNormale((n + 0.5) / (r + 1));
  return {
    d: i - a,
    c: -0.5 * (i + a),
  };
}

// Regola generale del protocollo per gli indici di tempo. Non si applica ai go dell'SSRT.
export const tempiAmmessi = (tempi) => tempi.filter((t) => t >= 150 && t <= 3000);
