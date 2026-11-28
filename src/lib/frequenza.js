// Frequenza dello schermo stimata dalla mediana di 60 fotogrammi.
export function misuraFrequenza() {
  return new Promise((fine) => {
    const t = [];
    const scadenza = setTimeout(() => fine(null), 4000);
    const passo = (ora) => {
      t.push(ora);
      if (t.length < 61) return requestAnimationFrame(passo);
      clearTimeout(scadenza);
      const intervalli = t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b);
      fine(Math.round(1000 / intervalli[30]));
    };
    requestAnimationFrame(passo);
  });
}
