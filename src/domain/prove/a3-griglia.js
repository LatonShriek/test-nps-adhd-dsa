// Griglia dell’n-back spaziale: caselle e coordinate.
export const CASELLE_NBACK = [0, 1, 2, 3, 5, 6, 7, 8];

export const LATO_CASELLA = 24;

export const ORIGINE_X_GRIGLIA = 100 - 1.5 * LATO_CASELLA;

export const ORIGINE_Y_GRIGLIA = 4;

export const origineCasella = (e) => ({
  x: ORIGINE_X_GRIGLIA + (e % 3) * LATO_CASELLA,
  y: ORIGINE_Y_GRIGLIA + Math.floor(e / 3) * LATO_CASELLA,
});
