import { proveValide } from '../origine.js';

export const REGOLE_A2 = {
  diretto: `Guarda i quadrati che si accendono. Quando hanno finito, toccali nello stesso ordine.`,
  inverso: `Guarda i quadrati che si accendono. Quando hanno finito, toccali al contrario: prima l’ultimo che si è acceso, poi indietro fino al primo.`,
  riordino: `Guarda i quadrati che si accendono. Quando hanno finito, tocca quelli che si sono accesi andando da sinistra verso destra, anche se si sono accesi in un altro ordine.`,
};

export const REGOLA_RISPOSTA_A2 = `Tocca un quadrato alla volta. Quando hai finito, tocca “Fatto”. Se sbagli, prima di “Fatto” tocca “Ricomincio” e rifai tutta la risposta.`;

export const consegnaParteA2 = (e) => `«${REGOLE_A2[e]} ${REGOLA_RISPOSTA_A2}»`;

export const CONSEGNA_A2 = `Sullo schermo ci sono dei quadrati. Alcuni si accenderanno. Faremo tre giochi: prima di ognuno ti spiego la regola.`;

export const partenzaA2 = (e) => (e <= 8 ? 2 : 3);

export const esitiParteA2 = (e, t) =>
  proveValide(e)
    .filter((e) => e.condizione === t)
    .map((e) => ({
      lunghezza: Number(e.lunghezza),
      corretta: !!e.corretta,
    }));
