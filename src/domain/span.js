export const conStopSpan = (cfg) => Number(cfg.stop) !== 0;

// Massimo per parte: l'inverso può avere un tetto proprio (massimo_inverso); senza il campo vale il massimo comune (dati precedenti).
export const massimoParteSpan = (cfg, parte) =>
  parte === `inverso` && cfg.massimo_inverso !== undefined ? Number(cfg.massimo_inverso) : Number(cfg.massimo);

export function prossimaProvaSpan(e, t, n, r = 2, stop = true) {
  let i = (e) => n.filter((t) => t.lunghezza === e);
  for (let n = e; n <= t; n++) {
    if (i(n).length < 2)
      return {
        lunghezza: n,
        indice: i(n).length,
      };
    if (stop && !i(n).some((e) => e.corretta))
      return n === 3 && e === 3 && r < 3 && i(2).length < 2
        ? {
            lunghezza: 2,
            indice: i(2).length,
          }
        : null;
  }
  return null;
}

export function punteggiSpan(e, t, n = 2) {
  let r = t.filter((e) => e.corretta),
    i = n < 3 && e === 3 && r.some((e) => e.lunghezza === 3) ? 2 : 0;
  return {
    span: r.length ? Math.max(...r.map((e) => e.lunghezza)) : 0,
    totale: r.length + i,
    accredito: i,
  };
}

export const partenzaSpan = (e, t) =>
  e
    ? {
        partenza: 3,
        minimo: 3,
      }
    : {
        partenza: t,
        minimo: 2,
      };

export const corretteDaTre = (e) => e.filter((e) => e.corretta && e.lunghezza >= 3).length;

export const NOMI_PARTI_A2 = {
  diretto: `Stesso ordine`,
  inverso: `Al contrario`,
  riordino: `Da sinistra a destra`,
};
