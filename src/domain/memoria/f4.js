import { ur } from './materiale.js';

export const Ui = {
  destra: 0,
  giu: 90,
  sinistra: 180,
  su: 270,
};

export const Gi = (e) => (ur[e] === `mucca` ? `la mucca` : `il ${ur[e]}`);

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
  verbale: `Ogni animale ha un numero. Poi, uno alla volta, sentirai il nome di un animale e subito dopo un numero: da quel momento è il suo numero. A volte è lo stesso di prima. Quando hai sistemato il numero nella testa, tocca “Fatto”. Alla fine ti chiedo l’ultimo numero di ogni animale.`,
  visuospaziale: `Ogni disegno sta in una casella. Poi, uno alla volta, a sinistra compare un disegno: è quello di cui ti parlo. Dopo vedrai dove sta adesso, oppure una freccia: spostalo con la mente di una casella in quella direzione. A volte resta dov’era. Quando hai sistemato tutto nella testa, tocca “Fatto”. Alla fine tocca l’ultimo posto di ogni disegno.`,
};
