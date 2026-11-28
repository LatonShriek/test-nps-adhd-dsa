import { mescola, quota } from '../statistica.js';
import { V } from './liste.js';
import { ar, nr } from './costruzione.js';
import { dr, fr } from './materiale.js';
import { W } from './comune.js';

export function Ci(e) {
  let t = 0,
    n = 0;
  for (let r of e) {
    let e = String(r.attesa).includes(`-`) ? `-` : ``,
      i = String(r.attesa).split(e),
      a = String(r.risposta ?? ``).split(e);
    i.forEach((e, r) => {
      (n++, a[r] === e && t++);
    });
  }
  return quota(t, n);
}

export const wi = 6e3;

export const Ti = {
  basso: 2,
  alto: 3,
};

export const Ei = (e) => (e ? 3 : 5);

export function Di(e, t, n, r) {
  let i = V(`f3-${e}-${t}-${n}-${r}`),
    a = t === `alto` ? 3 : 2,
    o = mescola(i, e === `verbale` ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, n),
    s = nr(i, n * a, dr.length, fr.length, 30);
  return o.map((e, t) => ({
    memoria: e,
    giudizi: s.slice(t * a, t * a + a),
  }));
}

export const Oi = {
  verbale: [`Sì`, `No`],
  visuospaziale: [`Uguali`, `Diversi`],
};

export const ki = {
  verbale: `Sentirai delle parole. Per ognuna tocca “Sì” se è un animale e “No” se non lo è. Rispondi bene e senza aspettare.`,
  visuospaziale: `Vedrai due disegni. Tocca “Uguali” se sono uguali e “Diversi” se non lo sono. Rispondi bene e senza aspettare.`,
};

export const Ai = {
  verbale: `Adesso fai due cose. Prima senti un numero: ricordalo. Poi arrivano delle parole: dì se sono animali, come prima. Poi un altro numero, e così via. Alla fine tocca i numeri nell’ordine in cui li hai sentiti e poi “Fatto”.`,
  visuospaziale: `Adesso fai due cose. Prima si accende un quadrato: ricordalo. Poi arrivano i disegni: dì se sono uguali, come prima. Poi un altro quadrato, e così via. Alla fine tocca i quadrati nell’ordine in cui si sono accesi e poi “Fatto”.`,
};

export const Mi = (e, t) =>
  W(e, (e) => e.condizione === t).map((e) => ({
    lunghezza: Number(e.lunghezza),
    corretta: !!e.corretta,
  }));

export const Pi = 1500;

export const Fi = (e, t, n) =>
  ar(V(`f4-${e}-${t}-${n ? `breve` : `intera`}`), t, n ? 3 : 6, e === `visuospaziale`, 200, Pi);

export const Ii = 24;

export const Li = 27;

export const Ri = 73 - Ii / 2;

export const zi = 12;

export const Bi = (e) => ({
  x: Ri + (e % 3) * Li,
  y: zi + Math.floor(e / 3) * Li,
});
