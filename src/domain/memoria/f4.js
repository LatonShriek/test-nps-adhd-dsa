import { ar } from './costruzione.js';
import { V } from './liste.js';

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

export const Ui = {
  destra: 0,
  giu: 90,
  sinistra: 180,
  su: 270,
};

export const Ki = [
  {
    id: `fatto`,
    etichetta: `Fatto`,
    x: 145,
    y: 96,
    l: 47,
    a: 21,
    classe: `grande`,
  },
];

export const qi = {
  visuospaziale: `Ogni disegno sta in una casella. Poi, uno alla volta, a sinistra compare un disegno: è quello di cui ti parlo. Dopo vedrai dove sta adesso, oppure una freccia: spostalo con la mente di una casella in quella direzione. A volte resta dov’era. Quando hai sistemato tutto nella testa, tocca “Fatto”. Alla fine tocca l’ultimo posto di ogni disegno.`,
};
