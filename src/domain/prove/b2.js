// B2: scelta tra premio piccolo dopo poco e premio grande dopo un'attesa lunga, in due condizioni.
// Struttura dal compito di scelta con attesa (Marco et al., 2009: 2 s/1 punto contro 30 s/2 punti, 6–17 anni).
import { differenza, mescola, quota, serie } from '../statistica.js';
import { proveValide } from '../origine.js';

export const CONDIZIONI_B2 = ['accorcia', 'uguale'];

export const generaScelte = (caso, quante) =>
  mescola(caso, serie(quante, (i) => ({ subitoA: i % 2 ? 'destra' : 'sinistra' })));

// Secondi di attesa prima e dopo il premio. «uguale»: la prova dura lo stesso qualunque sia la scelta.
export function durateAttesa(condizione, scelta, { attesaBreve, attesaLunga }) {
  if (scelta === 'dopo') return { prima: Number(attesaLunga), dopo: 0 };
  const resto = condizione === 'uguale' ? Number(attesaLunga) - Number(attesaBreve) : 0;
  return { prima: Number(attesaBreve), dopo: resto };
}

export function indiciAttesa(seduta) {
  const prove = proveValide(seduta);
  const per = (c) => {
    const p = prove.filter((x) => x.condizione === c);
    return quota(p.filter((x) => x.scelta === 'dopo').length, p.length);
  };
  const conta = (c) => prove.filter((x) => x.condizione === c).length;
  const accorcia = per('accorcia');
  const uguale = per('uguale');
  return {
    accorcia,
    uguale,
    differenza: differenza(uguale, accorcia),
    n: { accorcia: conta('accorcia'), uguale: conta('uguale') },
  };
}
