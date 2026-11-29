import { describe, expect, it } from 'vitest';
import { readdirSync } from 'node:fs';
import { sr, dr, fr, ur, U } from '../src/domain/memoria/materiale.js';
import { J } from '../src/domain/memoria/comune.js';
import { Gi } from '../src/domain/memoria/f4.js';

const file = (cartella) =>
  new Set(readdirSync(new URL(`../src/assets/audio/${cartella}/`, import.meta.url)).map((n) => n.normalize('NFC')));
const parole = file('parole');
const cifre = file('cifre');
const cifraParlata = (parola) => cifre.has(`${U.indexOf(parola)}.wav`);

describe('registrazioni audio', () => {
  it('ci sono le nove cifre di A1', () => {
    for (let n = 1; n <= 9; n++) expect(cifre.has(`${n}.wav`), `${n}.wav`).toBe(true);
  });

  it('prima voce: nessuna parola richiesta dai compiti resta senza file', () => {
    const richieste = [...J, ...dr, ...fr, ...ur.map((_, i) => Gi(i)), 'questa è la prima voce'];
    const mancanti = richieste.filter((p) => !parole.has(`${p.replaceAll(' ', '_')}.mp3`));
    expect(mancanti).toEqual([]);
    expect(U.slice(1).every(cifraParlata)).toBe(true);
  });

  it('seconda voce: parole di F1C e cifre di F2', () => {
    const richieste = [...sr, ...U.slice(1), 'questa è la seconda voce'];
    const mancanti = richieste.filter((p) => !parole.has(`b_${p.replaceAll(' ', '_')}.mp3`));
    expect(mancanti).toEqual([]);
  });
});
