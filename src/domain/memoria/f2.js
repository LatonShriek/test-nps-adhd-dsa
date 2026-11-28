import { tr } from './costruzione.js';
import { W } from './comune.js';

export function vi(e) {
  let t = e === `verbale` ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 1, 2, 3, 4, 5, 6, 7, 8],
    n = new Set(),
    r = (r) => ({
      pratica: tr(`f2-pratica-${e}-${r}`, t, [3], 2, e === `verbale`, r === `segnato`, n)[3],
      prove: tr(`f2-${e}-${r}`, t, [3, 4, 5, 6, 7, 8], 2, e === `verbale`, r === `segnato`, n),
    });
  return {
    diretto: r(`diretto`),
    segnato: r(`segnato`),
    soppressione: r(`soppressione`),
  };
}

export const yi = {
  diretto: `Nello stesso ordine`,
  segnato: `Quello diverso va in fondo`,
  soppressione: `Nello stesso ordine, dicendo «la la»`,
};

export const bi = {
  verbale: {
    diretto: `Sentirai alcuni numeri. Quando sono finiti, ripetili nello stesso ordine.`,
    segnato: `Sentirai alcuni numeri. Uno è detto con una voce diversa. Quando sono finiti, ripeti prima gli altri, nel loro ordine, e per ultimo quello con la voce diversa.`,
    soppressione: `Mentre ascolti i numeri, ripeti sempre «la, la, la» a voce bassa. Quando sono finiti, smetti e ripeti i numeri nello stesso ordine.`,
  },
  visuospaziale: {
    diretto: `Guarda i quadrati che si accendono. Quando hanno finito, toccali nello stesso ordine.`,
    segnato: `Guarda i quadrati che si accendono. Uno si accende di rosso con il bordo bianco. Quando hanno finito, tocca prima gli altri, nel loro ordine, e per ultimo quello rosso.`,
    soppressione: ``,
  },
};

export const xi = (e, t) =>
  W(e, (e) => e.condizione === t).map((e) => ({
    lunghezza: Number(e.lunghezza),
    corretta: !!e.corretta,
  }));
