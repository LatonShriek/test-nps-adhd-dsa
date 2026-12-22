// Ordine di sessioni e compiti. Dal protocollo: due sessioni, ordine bilanciato e quadrato latino.
// Il quadrato ciclico e l'alternanza A/B sono scelte di progetto [C]: bilanciano le posizioni, non le sequenze.
export const SESSIONI = { A: ['A1', 'A2', 'F4', 'A4', 'B2'], B: ['B1', 'B3', 'B4', 'B4c', 'B5', 'CF'] };
const ruota = (v, k) => v.map((_, i) => v[(i + k) % v.length]);

export function ordine(numero) {
  const i = Math.max(1, Math.floor(numero)) - 1;
  const prima = i % 2 === 0 ? 'A' : 'B';
  const giro = Math.floor(i / 2);
  return {
    sessioni: prima === 'A' ? ['A', 'B'] : ['B', 'A'],
    A: ruota(SESSIONI.A, giro % SESSIONI.A.length),
    B: ruota(SESSIONI.B, giro % SESSIONI.B.length),
  };
}
