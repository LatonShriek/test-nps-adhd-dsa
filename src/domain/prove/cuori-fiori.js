// Cuori e fiori (compito «Dots» di Davidson et al. 2006, Neuropsychologia 44:2037-78; stimoli e testi propri).
// Parti pure: nessun accesso a schermo o dati. Origine dei parametri: vedi src/tasks/cuori-fiori.js.
import { differenza, mediana, mescola, quota, serie } from '../statistica.js';
import { proveValide } from '../origine.js';

export const BLOCCHI_CF = [`congruente`, `incongruente`, `misto`];

const regolaDi = (figura) => (figura === `cuore` ? `stesso` : `opposto`);
const opposto = (lato) => (lato === `sinistra` ? `destra` : `sinistra`);

export const provaCF = (figura, lato) => ({
  figura,
  lato,
  regola: regolaDi(figura),
  attesa: regolaDi(figura) === `stesso` ? lato : opposto(lato),
});

// Blocco con n prove (n pari; nel misto n multiplo di 4): metà a sinistra e metà a destra per ogni figura.
export function bloccoCF(caso, tipo, n) {
  const figure = tipo === `congruente` ? [`cuore`] : tipo === `incongruente` ? [`fiore`] : [`cuore`, `fiore`];
  const perFigura = n / figure.length;
  const prove = figure.flatMap((f) => [
    ...serie(perFigura / 2, () => provaCF(f, `sinistra`)),
    ...serie(perFigura / 2, () => provaCF(f, `destra`)),
  ]);
  return mescola(caso, prove);
}

// Risposte con tempo sotto 200 ms: «anticipatorie» (Davidson et al. 2006); escluse dal tempo mediano.
export const SOGLIA_ANTICIPO_MS = 200;

export function indiciBloccoCF(prove, tipo) {
  const p = prove.filter((x) => x.condizione === tipo);
  if (!p.length) return { n: 0, accuratezza: null, tr: null, anticipate: null };
  const giuste = p.filter((x) => x.corretta);
  const tempi = giuste.filter((x) => x.rt_ms !== null && x.rt_ms >= SOGLIA_ANTICIPO_MS).map((x) => Number(x.rt_ms));
  return {
    n: p.length,
    accuratezza: quota(giuste.length, p.length),
    tr: mediana(tempi),
    anticipate: quota(p.filter((x) => x.rt_ms !== null && x.rt_ms < SOGLIA_ANTICIPO_MS).length, p.length),
  };
}

export function indiciCuoriFiori(e) {
  const prove = proveValide(e);
  const b = Object.fromEntries(BLOCCHI_CF.map((t) => [t, indiciBloccoCF(prove, t)]));
  return {
    blocchi: b,
    // Costo di interferenza: incongruente − congruente (accuratezza: congruente − incongruente, così positivo = peggio).
    costoInterferenzaTr: differenza(b.incongruente.tr, b.congruente.tr),
    costoInterferenzaAcc: differenza(b.congruente.accuratezza, b.incongruente.accuratezza),
    // Costo del misto: misto − incongruente (scelta di progetto: alternare le regole al netto della regola più difficile).
    costoMistoTr: differenza(b.misto.tr, b.incongruente.tr),
    costoMistoAcc: differenza(b.incongruente.accuratezza, b.misto.accuratezza),
  };
}
