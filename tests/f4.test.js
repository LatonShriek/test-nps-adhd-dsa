import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { Fi, Pi } from '../src/domain/memoria/f4.js';
import { ar } from '../src/domain/memoria/costruzione.js';
import { V } from '../src/domain/memoria/liste.js';
import { mescola } from '../src/domain/statistica.js';
import { COMPITI } from '../src/tasks/registro.js';
import { SESSIONI } from '../src/domain/sessione/ordine.js';

describe('F4 dopo la rimozione del modulo di ricerca', () => {
  it('sequenze e ordine delle domande sono identici a prima (impronta presa il 29/11)', () => {
    const tutto = { pratica: ar(V('f4-pratica-visuospaziale'), 2, 2, true, 200, Pi) };
    for (const r of [2, 3]) for (const breve of [false, true]) {
      const gen = V(`f4-ordine-visuospaziale-${r}`);
      tutto[`${r}-${breve}`] = Fi('visuospaziale', r, breve).map((p) => [p, mescola(gen, [...Array(r).keys()])]);
    }
    expect(createHash('sha256').update(JSON.stringify(tutto)).digest('hex'))
      .toBe('e95aa31099ddd0f03ae0129234390f932f8a3c0ce4b1333b62dc6be6b250d25a');
  });
  it('nell’app restano solo i compiti del protocollo', () => {
    const codici = COMPITI.map((c) => c.codice);
    expect(COMPITI.every((c) => c.gruppo === 'protocollo')).toBe(true);
    expect([...codici].sort()).toEqual([...SESSIONI.A, ...SESSIONI.B, 'B2'].sort());
  });
});
