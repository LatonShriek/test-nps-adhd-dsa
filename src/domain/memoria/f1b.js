import { Y } from './comune.js';
import { V, Zn } from './liste.js';
import { U, ur } from './materiale.js';

export function ii(e, t) {
  let n = e === `animale-cifra` ? Y(0, 4) : Y(0, 30),
    r = e === `animale-cifra` ? Y(1, 9) : e === `forma-colore` ? Y(0, 6) : Y(0, 9),
    i = t
      ? {
          bersaglio: 2,
          nuovo: 1,
          esca: 1,
        }
      : {
          bersaglio: 6,
          nuovo: 3,
          esca: 3,
        };
  return Zn(V(`f1b-${e}-${t ? `breve` : `intera`}`), n, r, [2, 3, 4], i);
}

export const ai = {
  'animale-cifra': `Ogni animale riceve un numero. Alla fine ti dico un animale e un numero. Tocca “Sì” se in questo gruppo quell’animale aveva proprio quel numero. Altrimenti tocca “No”.`,
  'forma-colore': `Ogni figura ha un colore. Alla fine vedrai una figura colorata. Tocca “Sì” se in questo gruppo quella figura aveva proprio quel colore. Altrimenti tocca “No”.`,
  'forma-posizione': `Ogni figura sta in un quadrato. Alla fine vedrai una figura in un quadrato. Tocca “Sì” se in questo gruppo quella figura stava proprio lì. Altrimenti tocca “No”.`,
};

export const si = ([e, t]) => [`il ${ur[e]}`.replace(`il mucca`, `la mucca`), U[t]];
