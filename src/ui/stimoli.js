export const STIMOLI = {
  // Stimoli neutri, uguali per tutte le età.
  quadrato: (x, y, r, colore = '#f4f6f8') =>
    `<rect data-stimolo="quadrato" x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="${colore}"/>`,
  gettone: (x, y, r, colore = '#f4f6f8') =>
    `<g data-stimolo="gettone" fill="none" stroke="${colore}"><circle cx="${x}" cy="${y}" r="${r * 0.85}" stroke-width="${r * 0.22}"/><circle cx="${x}" cy="${y}" r="${r * 0.35}" fill="${colore}" stroke="none"/></g>`,
  // Volto schematico: sorridente (ricompensa sociale) o neutro. Disegno proprio, nessun personaggio protetto.
  volto: (x, y, r, sorride, colore = '#f4f6f8') =>
    `<g data-stimolo="${sorride ? 'volto-sorridente' : 'volto-neutro'}" fill="none" stroke="${colore}" stroke-width="${r * 0.1}" stroke-linecap="round"><circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.25}" r="${r * 0.07}" fill="${colore}" stroke="none"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.25}" r="${r * 0.07}" fill="${colore}" stroke="none"/>${sorride ? `<path d="M${x - r * 0.45} ${y + r * 0.2}Q${x} ${y + r * 0.7} ${x + r * 0.45} ${y + r * 0.2}"/>` : `<path d="M${x - r * 0.4} ${y + r * 0.45}H${x + r * 0.4}"/>`}</g>`,
  croce: (e = 100, t = 40) => `<path d="M${e - 4} ${t}h8M${e} ${t - 4}v8" stroke="#fff" stroke-width="1" fill="none"/>`,
  testo: (e, t, n, r = 8, i = `#fff`) =>
    `<text x="${e}" y="${t}" font-size="${r}" text-anchor="middle" dominant-baseline="middle" fill="${i}" font-family="system-ui,sans-serif">${n}</text>`,
  freccia: (x, y, verso, scala = 1) =>
    `<path data-stimolo="freccia" data-verso="${verso}" transform="translate(${x} ${y}) scale(${verso === 'destra' ? scala : -scala} ${scala})" d="M-18-4.5H2V-13L19 0 2 13V4.5H-18Z" fill="#f4f6f8"/>`,
};

export const PARTI_SPAN = [`diretto`, `inverso`, `riordino`];
