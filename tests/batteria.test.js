import { describe, expect, it } from 'vitest';
import {
  STATI, ordineProposto, sposta, nuovaBatteria, prossimo, segna, spostaDaFare,
  riconcilia, ordineModificato, daRiprendere, infoPerSeduta, incontroValido,
} from '../src/domain/sessione/batteria.js';
import { ordine } from '../src/domain/sessione/ordine.js';
import { creaBatterie, depositoInMemoria } from '../src/data/batterie.js';
import { leggiImpostazioni } from '../src/domain/sessione/preparazione.js';
import { COMPITI } from '../src/tasks/registro.js';
import { compitiPossibili } from '../src/domain/sessione/batteria.js';
import { csvBatterie } from '../src/data/export/batterie.js';

const batteria = () => {
  const proposto = ordineProposto('A', 1);
  return nuovaBatteria({ id: 'b1', codice: 'P01', sessione: 'A', numero: 1, proposto, scelto: proposto, creata: '2026-12-01' });
};

describe('batteria', () => {
  it('segue la rotazione del numero progressivo', () => {
    expect(ordineProposto('A', 3)).toEqual(ordine(3).A);
    expect(ordineProposto('B', 4)).toEqual(ordine(4).B);
    expect(ordineProposto('scelta', 1, ['B4', 'A4'])).toEqual(['A4', 'B4']);
    expect(ordineProposto('scelta', 2, ['B4', 'A4'])).toEqual(['B4', 'A4']);
  });
  it('registra i cambi di ordine', () => {
    const b = batteria();
    expect(ordineModificato(b)).toBe(false);
    expect(ordineModificato({ ...b, ordine: sposta(b.ordine, 0, 1) })).toBe(true);
    expect(sposta(b.ordine, 0, -1)).toEqual(b.ordine);
  });
  it('propone il primo compito mancante; saltati esclusi, interrotti da ripetere', () => {
    let b = segna(batteria(), 'A1', STATI.concluso);
    b = segna(b, 'A2', STATI.saltato);
    expect(prossimo(b)).toBe('F4');
    b = segna(b, 'F4', STATI.interrotto);
    expect(prossimo(b)).toBe('F4');
    expect(infoPerSeduta(b, 'F4', '2026-12-01')).toMatchObject({ posizione: 3, saltati_prima: 'A2', ripetizione_dopo_interruzione: true });
    expect(prossimo({ ...b, chiusa: true })).toBeNull();
    const soloSaltati = batteria();
    for (const c of soloSaltati.ordine) soloSaltati.stati[c] = STATI.saltato;
    expect(prossimo(soloSaltati)).toBeNull();
    expect(daRiprendere(soloSaltati)).toBe(true);
  });
  it('sposta solo i compiti ancora da fare', () => {
    const b = segna(batteria(), 'A2', STATI.concluso);
    expect(spostaDaFare(b, 'F4', -1).ordine).toEqual(['F4', 'A2', 'A1', 'A4', 'B2']);
    expect(spostaDaFare(b, 'A1', -1)).toBe(b);
    expect(spostaDaFare(b, 'A2', 1)).toBe(b);
  });
  it('si riallinea alle prove salvate della stessa batteria', () => {
    const di = (codiceTest, esito, id = 'b1') => ({ codiceTest, esito, extra: { batteria: { id } } });
    const b = riconcilia(batteria(), [di('A1', 'conclusa'), di('A2', 'interrotta'), di('F4', 'conclusa', 'altra')]);
    expect([b.stati.A1, b.stati.A2, b.stati.F4]).toEqual(['concluso', 'interrotto', 'da fare']);
    expect(riconcilia(segna(batteria(), 'A2', STATI.saltato), [di('A2', 'interrotta')]).stati.A2).toBe('saltato');
  });
  it('i dati dell’incontro valgono solo per quel giorno e quella batteria', () => {
    const i = { batteriaId: 'b1', giorno: '2026-12-01' };
    expect(incontroValido(i, 'b1', '2026-12-01')).toBe(true);
    expect(incontroValido(i, 'b1', '2026-12-02')).toBe(false);
    expect(incontroValido(i, 'b2', '2026-12-01')).toBe(false);
  });
  it('si salva per operatore e si esporta', () => {
    const deposito = depositoInMemoria();
    const mie = creaBatterie(deposito, 'io');
    mie.salva(batteria());
    mie.salva({ ...batteria(), chiusa: true });
    expect(mie.tutte()).toHaveLength(1);
    expect(mie.leggi('b1').chiusa).toBe(true);
    expect(creaBatterie(deposito, 'altro').tutte()).toEqual([]);
    expect(csvBatterie(mie.tutte()).split('\r\n').filter(Boolean)).toHaveLength(6);
  });
  it('ogni compito della batteria esiste e parte con le impostazioni standard a ogni età ammessa', () => {
    for (const codice of compitiPossibili()) {
      const compito = COMPITI.find((c) => c.codice === codice);
      for (let anni = compito.eta[0]; anni <= compito.eta[1]; anni++) {
        const campi = compito.campi(anni);
        expect(leggiImpostazioni(campi, campi.map((c) => String(c.valore))).errori).toEqual([]);
      }
    }
  });
});
