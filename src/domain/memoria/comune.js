import { proveValide } from '../origine.js';
import { mediana, quota } from '../statistica.js';
import { cr, lr, sr } from './materiale.js';
import { V, Xn } from './liste.js';

export const Rr = (e) =>
  e.map((e) => ({
    ...e,
    classe: e.classe ?? `grande`,
  }));

export const W = (e, t = () => !0) => proveValide(e).filter(t);

export const G = (e) => quota(e.filter((e) => e.corretta === !0).length, e.length);

export const K = (e) => quota(e.filter((e) => e.risposta === `si`).length, e.length);

export const Wr = (e) =>
  mediana(e.filter((e) => e.corretta === !0 && typeof e.tr_ms == `number`).map((e) => Number(e.tr_ms)));

export const q = (e) => (e === null ? null : Math.round(e));

export const J = [...sr, ...cr, ...lr];

export const Y = (e, t) =>
  Array.from(
    {
      length: t,
    },
    (t, n) => e + n,
  );

export const Kr = [`verbale`, `visuospaziale`, `oggetti`];

export const qr = (e) =>
  e === `verbale`
    ? {
        riserva: Y(0, sr.length),
        uniche: Y(sr.length, cr.length),
        nuove: Y(sr.length + cr.length, lr.length),
        aperto: !0,
      }
    : e === `oggetti`
      ? {
          riserva: Y(0, 30),
          uniche: Y(30, 20),
          nuove: Y(50, 20),
          aperto: !0,
        }
      : {
          riserva: Y(0, 9),
          uniche: [],
          nuove: [],
          aperto: !1,
        };

export function Jr(e, t) {
  let n = qr(e);
  return Xn(
    V(`f1a-${e}-${t ? `breve` : `intera`}`),
    n.riserva,
    [2, 3, 4],
    t ? 1 : 4,
    t ? n.uniche.slice(0, 4) : n.uniche,
    n.aperto,
  );
}

export const Qr = {
  verbale: `Sentirai alcune parole, una dopo l’altra. Poi ne sentirai ancora una. Se era nel gruppo appena sentito, tocca “Sì”. Se non c’era, tocca “No”.`,
  visuospaziale: `Alcuni quadrati si accenderanno, uno alla volta. Poi se ne accenderà ancora uno. Se si era acceso nel gruppo appena visto, tocca “Sì”. Altrimenti tocca “No”.`,
  oggetti: `Vedrai alcune figure, una alla volta. Poi ne vedrai ancora una. Se era nel gruppo appena visto, tocca “Sì”. Se non c’era, tocca “No”.`,
};

