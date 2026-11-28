export const formattaValore = (v) =>
  v === null || v === undefined
    ? '—'
    : typeof v === 'number'
      ? v.toLocaleString('it-IT', { maximumFractionDigits: 3 })
      : v;
