import { describe, expect, it } from 'vitest';
import { velocitaB1, velocitaB5 } from '../src/domain/prove/velocita.js';
import { velocitaPerCodice } from '../src/domain/sessione/contrasti.js';
import { trovaCompito } from '../src/tasks/registro.js';

describe('indice esplorativo di velocità', () => {
  it('B1: solo go con risposta, senza ricompensa, senza pratica né annullate', () => {
    const base = { condizione: 'neutro', go: true, risposto: true };
    const prove = [
      { ...base, rt_ms: 300 }, { ...base, rt_ms: 500 }, { ...base, rt_ms: 400 },
      { ...base, rt_ms: 50, pratica: true }, { ...base, rt_ms: 60, annullata: true },
      { ...base, rt_ms: 100, condizione: 'premio' }, { ...base, rt_ms: 110, condizione: 'calibrazione' },
      { ...base, rt_ms: 120, go: false }, { ...base, rt_ms: null, risposto: false },
    ];
    expect(velocitaB1({ prove })).toBe(400);
  });
  it('B5: solo risposte corrette', () => {
    const prove = [
      { categoria: 'corretta', rt_ms: 300 }, { categoria: 'corretta', rt_ms: 350 },
      { categoria: 'anticipazione', rt_ms: 90 }, { categoria: 'errore di scelta', rt_ms: 900 },
      { categoria: 'corretta', rt_ms: 600, pratica: true },
    ];
    expect(velocitaB5({ prove })).toBe(325);
    expect(velocitaB5({ prove: [] })).toBeNull();
  });
  it('per codice: le due mediane restano separate e mancano se manca la prova', () => {
    const seduta = {
      codice: 'P1', test: 'b5', gruppo: 'protocollo', esito: 'conclusa', creata: '2026-11-29',
      config: { attese: '1000, 2000, 3000' }, extra: {}, versioneCompito: trovaCompito('b5').versione,
      prove: [{ categoria: 'corretta', rt_ms: 320, attesa_ms: 600, precedente_ms: null }],
    };
    expect(velocitaPerCodice([seduta], trovaCompito)).toEqual([['P1', 320, null]]);
  });
});
