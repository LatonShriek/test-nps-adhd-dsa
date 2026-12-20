import { describe, expect, it } from 'vitest';
import { bloccoCF, indiciBloccoCF, indiciCuoriFiori, provaCF } from '../src/domain/prove/cuori-fiori.js';
import { generatoreCasuale } from '../src/domain/statistica.js';
import { compitoCF, disegnaFigura } from '../src/tasks/cuori-fiori.js';

const caso = () => generatoreCasuale(11);

describe('Cuori e fiori: costruzione dei blocchi', () => {
  it('cuore: stessa parte; fiore: parte opposta', () => {
    expect(provaCF('cuore', 'sinistra').attesa).toBe('sinistra');
    expect(provaCF('fiore', 'sinistra').attesa).toBe('destra');
    expect(provaCF('fiore', 'destra').attesa).toBe('sinistra');
  });
  it('congruente e incongruente: 40 prove, metà per lato', () => {
    for (const tipo of ['congruente', 'incongruente']) {
      const b = bloccoCF(caso(), tipo, 40);
      expect(b).toHaveLength(40);
      expect(b.filter((p) => p.lato === 'sinistra')).toHaveLength(20);
      expect(new Set(b.map((p) => p.figura)).size).toBe(1);
    }
  });
  it('misto: 20 cuori e 20 fiori, 10 per lato in ogni figura', () => {
    const b = bloccoCF(caso(), 'misto', 40);
    for (const f of ['cuore', 'fiore'])
      for (const l of ['sinistra', 'destra']) expect(b.filter((p) => p.figura === f && p.lato === l)).toHaveLength(10);
  });
  it('lo stimolo compare dal lato giusto', () => {
    expect(disegnaFigura('cuore', 'sinistra')).toContain('data-stimolo="cuore"');
    expect(disegnaFigura('fiore', 'destra')).toContain('translate(155 38)');
  });
});

describe('Cuori e fiori: punteggi', () => {
  const prova = (condizione, corretta, rt_ms) => ({ condizione, corretta, rt_ms, pratica: false, annullata: false });
  it('quota corrette, tempo mediano delle sole corrette, anticipate escluse dal tempo', () => {
    const p = [prova('congruente', true, 400), prova('congruente', true, 500), prova('congruente', false, 900), prova('congruente', true, 150)];
    const r = indiciBloccoCF(p, 'congruente');
    expect(r.accuratezza).toBeCloseTo(0.75, 6);
    expect(r.tr).toBe(450);
    expect(r.anticipate).toBeCloseTo(0.25, 6);
  });
  it('i costi hanno segno positivo quando l’incongruente e il misto vanno peggio', () => {
    const p = [
      ...[400, 420].map((t) => prova('congruente', true, t)),
      ...[600, 620].map((t) => prova('incongruente', true, t)),
      prova('incongruente', false, 700),
      ...[800, 820].map((t) => prova('misto', true, t)),
      prova('misto', false, 900),
      prova('misto', false, 950),
    ];
    const r = indiciCuoriFiori({ prove: p });
    expect(r.costoInterferenzaTr).toBe(200);
    expect(r.costoInterferenzaAcc).toBeGreaterThan(0);
    expect(r.costoMistoTr).toBe(200);
    expect(r.costoMistoAcc).toBeGreaterThan(0);
  });
  it('senza prove gli indici sono nulli', () => {
    expect(indiciCuoriFiori({ prove: [] }).costoMistoTr).toBeNull();
  });
});

describe('Cuori e fiori: scheda del compito', () => {
  it('ha parametri con origine e impostazioni valide', () => {
    expect(compitoCF.codice).toBe('CF');
    for (const c of compitoCF.campi()) expect(c.origine.length).toBeGreaterThan(0);
    for (const p of compitoCF.parametri) expect(p.origine.length).toBeGreaterThan(0);
  });
});

describe('Cuori e fiori: esecuzione completa con palco simulato', () => {
  it('somministra pratica e 3 blocchi da 40 e produce gli indici', async () => {
    let ora = 0;
    const prove = [];
    let ultimaFigura = null;
    const p = {
      salti: 0,
      chiedi: async () => 0,
      prova: async (fn) => fn(0),
      disegna: async (svg) => {
        const m = /data-stimolo="(cuore|fiore)"/.exec(svg);
        if (m) ultimaFigura = { figura: m[1], destra: /translate\(155 38\)|translate\(55 -12\)/.test(svg) };
        return (ora += 10);
      },
      pausa: async () => {},
      fino: async (t, d) => t + d,
      tasti: () => ({
        raccogli: async () => {
          const f = ultimaFigura;
          const lato = f.destra ? 'destra' : 'sinistra';
          const attesa = f.figura === 'cuore' ? lato : lato === 'sinistra' ? 'destra' : 'sinistra';
          return { scelta: attesa, rt: 450, tipo: 'touch', precoci: 0, extra: 0 };
        },
        togli: () => {},
      }),
    };
    const e = {
      p,
      caso: generatoreCasuale(3),
      s: { config: Object.fromEntries(compitoCF.campi().map((c) => [c.id, c.valore])), prove, extra: {}, etaAnni: 9 },
      salva: async () => {},
    };
    await compitoCF.esegui(e);
    const valide = prove.filter((x) => !x.pratica && !x.annullata);
    expect(valide).toHaveLength(120);
    expect(prove.filter((x) => x.pratica).length).toBeGreaterThanOrEqual(12);
    const esiti = compitoCF.esiti(e.s);
    expect(esiti.indici.find((i) => i.nome === 'quota corrette incongruente').valore).toBe(1);
    expect(esiti.indici.find((i) => i.nome.startsWith('costo del misto, tempo')).valore).toBe(0);
  });
});
