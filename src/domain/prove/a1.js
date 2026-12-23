import { numero, proveValide } from '../origine.js';
import { conStopSpan, corretteDaTre, massimoParteSpan, partenzaSpan, prossimaProvaSpan, punteggiSpan } from '../span.js';
import { quota } from '../statistica.js';

export const dataUrlInBuffer = (e) => Uint8Array.from(atob(e.slice(e.indexOf(`,`) + 1)), (e) => e.charCodeAt(0)).buffer;

export const PARTI_A1 = [`diretto`, `inverso`, `crescente`];

export const rispostaAttesaCifre = (e, t) =>
  e === `diretto` ? [...t] : e === `inverso` ? [...t].reverse() : [...t].sort((e, t) => e - t);

export const NOMI_PARTI_A1 = {
  diretto: `Nello stesso ordine`,
  inverso: `Al contrario`,
  crescente: `Dal più piccolo al più grande`,
};

export const REGOLE_A1 = {
  diretto: `Sentirai alcuni numeri. Quando sono finiti, ripetili nello stesso ordine.`,
  inverso: `Sentirai alcuni numeri. Quando sono finiti, ripetili al contrario: prima l’ultimo che hai sentito, poi indietro fino al primo.`,
  crescente: `Sentirai alcuni numeri. Quando sono finiti, ripetili in ordine, dal più piccolo al più grande.`,
};

export const esitiParteA1 = (e, t) =>
  proveValide(e)
    .filter((e) => e.condizione === t)
    .map((e) => ({
      lunghezza: Number(e.lunghezza),
      corretta: !!e.corretta,
    }));

export function riepilogoA1(e) {
  let t = numero(e.config, `partenza`);
  return PARTI_A1.map((r) => {
    let i = esitiParteA1(e, r),
      a = 0,
      o = 0;
    for (let t of proveValide(e).filter((e) => e.condizione === r)) {
      let e = String(t.attesa),
        n = String(t.risposta ?? ``);
      [...e].forEach((e, t) => {
        (o++, n[t] === e && a++);
      });
    }
    let s = partenzaSpan(r === `crescente`, t);
    return {
      parte: r,
      ...punteggiSpan(s.partenza, i, s.minimo),
      daTre: corretteDaTre(i),
      eseguite: i.length,
      completa: i.length > 0 && !prossimaProvaSpan(s.partenza, massimoParteSpan(e.config, r), i, s.minimo, conStopSpan(e.config)),
      seriale: quota(a, o),
    };
  });
}

