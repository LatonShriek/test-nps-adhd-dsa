import { Qn, V } from './liste.js';
import { qr } from './comune.js';

export function ui(e, t) {
  return Qn(V(`f1c-${e}-${t ? `breve` : `intera`}`), qr(e).riserva, t ? 4 : 8);
}

export const di = `#f2c14e`;

export const fi = `#2f6fed`;

export const pi = {
  verbale: `Sentirai parole dette da due voci. Ricorda solo quelle della prima voce. Lascia stare quelle della seconda. Alla fine ti dico una parola: tocca “Sì” se l’aveva detta la prima voce in questo gruppo. Altrimenti tocca “No”.`,
  visuospaziale: `Alcuni quadrati si accenderanno di giallo o di blu. Ricorda solo quelli gialli. Lascia stare quelli blu. Alla fine se ne accende uno bianco: tocca “Sì” se lì si era acceso il giallo in questo gruppo. Altrimenti tocca “No”.`,
  oggetti: `Vedrai figure gialle e blu. Ricorda solo quelle gialle. Lascia stare quelle blu. Alla fine vedrai una figura bianca: tocca “Sì” se era tra le gialle di questo gruppo. Altrimenti tocca “No”.`,
};

export const gi = (e) => (e === `verbale` ? [`diretto`, `segnato`, `soppressione`] : [`diretto`, `segnato`]);

export const _i = (e) => (e ? 4 : 8);
