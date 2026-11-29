import { describe, expect, it } from 'vitest';
import { readdirSync } from 'node:fs';

const cifre = new Set(readdirSync(new URL('../src/assets/audio/cifre/', import.meta.url)));

describe('registrazioni audio', () => {
  it('ci sono le nove cifre di A1', () => {
    for (let n = 1; n <= 9; n++) expect(cifre.has(`${n}.wav`), `${n}.wav`).toBe(true);
  });
});
