import { describe, expect, it } from 'vitest';
import { Palco } from '../src/ui/palco.js';
import { ProvaInterrotta, SedutaTerminata } from '../src/ui/interruzioni.js';
import { controllaPartecipante } from '../src/domain/sessione/partecipante.js';

// Palco senza schermo: si provano solo le attese.
const palcoSenzaSchermo = () => Object.assign(Object.create(Palco.prototype), { abort: new Set(), pendente: null, terminata: false });

describe('uscita da una prova libera', () => {
  it('chiude l’attesa in corso e rifiuta le successive', async () => {
    const p = palcoSenzaSchermo();
    const inCorso = p.attesa(() => () => {});
    p.termina();
    await expect(inCorso).rejects.toBeInstanceOf(SedutaTerminata);
    await expect(p.attesa(() => () => {})).rejects.toBeInstanceOf(SedutaTerminata);
    await expect(p.chiedi('a', 'b', ['c'])).rejects.toBeInstanceOf(SedutaTerminata);
  });
  it('la pausa dell’esaminatore resta una prova da ripetere', async () => {
    const p = palcoSenzaSchermo();
    const inCorso = p.attesa(() => () => {});
    p.interrompi('pausa');
    await expect(inCorso).rejects.toBeInstanceOf(ProvaInterrotta);
  });
});

describe('partecipante minimo', () => {
  it('basta il codice', () => {
    expect(controllaPartecipante({ codice: 'P01' })).toEqual([]);
  });
});
