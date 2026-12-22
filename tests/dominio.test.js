import { describe, expect, it } from 'vitest';
import { STIMOLI } from '../src/ui/stimoli.js';
import { calcolaSsrt, aggiornaRitardoStop, generaProveStop, indiciStop } from '../src/domain/prove/a4.js';
import { SEQUENZE_A1 } from '../src/domain/prove/a1-sequenze.js';
import { rispostaAttesaCifre } from '../src/domain/prove/a1.js';
import { SEQUENZE_A2, PRATICA_A2, rispostaAttesa, sequenzeUguali, TAVOLA, POSIZIONI_BLOCCHI } from '../src/domain/corsi-tavola.js';
import { prossimaProvaSpan, punteggiSpan, corretteDaTre, conStopSpan, massimoParteSpan } from '../src/domain/span.js';
import { generatoreCasuale, indiciSegnale } from '../src/domain/statistica.js';
import { sequenzaGoNoGo, ordineBlocchi, percentile } from '../src/domain/prove/b1.js';
import { bloccoApprendimento } from '../src/domain/prove/b3.js';
import { generaProveDurata } from '../src/domain/prove/b4.js';
import { ordine, SESSIONI } from '../src/domain/sessione/ordine.js';
import { Fi } from '../src/domain/memoria/f4.js';

const caso = () => generatoreCasuale(42);
const liste = (sequenze) => Object.entries(sequenze).flatMap(([n, l]) => l.map((s) => [Number(n), s]));

describe('stop-signal', () => {
  it('SSRT con integrazione: percentile dei go meno SSD medio', () => {
    const go = Array.from({ length: 100 }, (_, i) => 301 + i);
    const r = calcolaSsrt(go, 50, 25, [200, 250, 300]);
    expect(r.rango).toBe(50);
    expect(r.ssrt).toBe(350 - 250);
  });
  it('le omissioni go prendono il tempo più lungo', () => {
    expect(calcolaSsrt([100, 200, null, 300], 4, 3, [100]).tr).toBe(300);
  });
  it('la scala si muove di 50 ms entro i limiti', () => {
    expect(aggiornaRitardoStop(250, true, 50, 50, 900)).toBe(300);
    expect(aggiornaRitardoStop(50, false, 50, 50, 900)).toBe(50);
  });
  it('compone le prove richieste, anche di soli go', () => {
    const conta = (p) => p.filter((x) => x.stop).length;
    expect(conta(generaProveStop(caso(), 51, 17))).toBe(17);
    const soloGo = generaProveStop(caso(), 12, 0);
    expect(soloGo).toHaveLength(12);
    expect(conta(soloGo)).toBe(0);
  });
  it('senza prove non inventa un SSRT', () => {
    expect(indiciStop({ prove: [], config: {} }).ssrt).toBeNull();
  });
});

describe('span: dalle lunghezze 3 nessuna sequenza si risolve con la regola sbagliata', () => {
  const inOrdine = (s) => [...s].sort((a, b) => a - b);
  it('A1 cifre', () => {
    for (const parte of ['diretto', 'inverso', 'crescente'])
      for (const [n, s] of liste(SEQUENZE_A1[parte])) {
        if (n < 3) continue;
        const risposte = ['diretto', 'inverso', 'crescente'].map((r) => rispostaAttesaCifre(r, s).join());
        expect(new Set(risposte).size, `${parte} ${s}`).toBe(3);
      }
  });
  it('A2 quadrati', () => {
    for (const parte of Object.keys(SEQUENZE_A2))
      for (const [n, s] of liste(SEQUENZE_A2[parte])) {
        if (n < 3) continue;
        const giusta = rispostaAttesa(parte, s);
        for (const altra of ['diretto', 'inverso', 'riordino'].filter((r) => r !== parte))
          expect(sequenzeUguali(giusta, rispostaAttesa(altra, s)), `${parte} ${s} = ${altra}`).toBe(false);
      }
    expect(PRATICA_A2).toBeDefined();
    expect(inOrdine([2, 1])).toEqual([1, 2]);
  });
  it('i nove quadrati stanno nell’area e non si sovrappongono', () => {
    expect(POSIZIONI_BLOCCHI).toHaveLength(9);
    for (const [i, a] of POSIZIONI_BLOCCHI.entries()) {
      // Le coordinate sono i centri dei quadrati.
      const m = TAVOLA.lato / 2;
      expect(Math.min(a.x - m, a.y - m)).toBeGreaterThanOrEqual(0);
      expect(a.x + m).toBeLessThanOrEqual(TAVOLA.larghezza);
      expect(a.y + m).toBeLessThanOrEqual(TAVOLA.altezza);
      for (const b of POSIZIONI_BLOCCHI.slice(i + 1))
        expect(Math.abs(a.x - b.x) >= TAVOLA.lato || Math.abs(a.y - b.y) >= TAVOLA.lato).toBe(true);
    }
  });
  it('si ferma quando entrambe le prove di una lunghezza sono sbagliate', () => {
    const errori = [{ lunghezza: 3, corretta: false }, { lunghezza: 3, corretta: false }];
    expect(prossimaProvaSpan(3, 9, errori, 3)).toBeNull();
  });
  it('accredito della partenza da 3 e conteggio uniforme da tre', () => {
    const prove = [{ lunghezza: 3, corretta: true }, { lunghezza: 4, corretta: false }];
    expect(punteggiSpan(3, prove, 2)).toMatchObject({ span: 3, totale: 3, accredito: 2 });
    expect(corretteDaTre([...prove, { lunghezza: 2, corretta: true }])).toBe(1);
  });
});

describe('altri compiti del protocollo', () => {
  it('d′ cresce con la discriminazione ed è nullo a prestazione pari', () => {
    expect(indiciSegnale(5, 10, 5, 10).d).toBeCloseTo(0, 6);
    expect(indiciSegnale(9, 10, 1, 10).d).toBeGreaterThan(2);
    expect(indiciSegnale(5, 10, 5, 10).c).toBeCloseTo(0, 6);
    expect(indiciSegnale(9, 10, 9, 10).c).toBeLessThan(0);
  });
  it('B1: 35 go e 15 no-go, blocchi ABBA o BAAB, percentile interpolato', () => {
    expect(sequenzaGoNoGo(caso(), 35, 15).filter(Boolean)).toHaveLength(35);
    const o = ordineBlocchi(caso());
    expect(o[0]).toBe(o[3]);
    expect(o[1]).toBe(o[2]);
    expect(o[0]).not.toBe(o[1]);
    expect(percentile([1, 2, 3, 4, 5], 0.75)).toBe(4);
  });
  it('B3: proporzioni esatte per coppia', () => {
    const prove = bloccoApprendimento(caso(), 20);
    expect(prove).toHaveLength(60);
    for (const [coppia, attese] of [['AB', 16], ['CD', 14], ['EF', 12]]) {
      const della = prove.filter((p) => p.coppia === coppia);
      expect(della).toHaveLength(20);
      expect(della.filter((p) => p.vince === coppia[0])).toHaveLength(attese);
    }
  });
  it('B4: 60 prove con tre livelli e due contesti', () => {
    expect(generaProveDurata(caso(), [true, false], [8, 16, 24], 10)).toHaveLength(60);
  });
  it('ordine delle sessioni alternato e ruotato', () => {
    expect(ordine(1).sessioni).toEqual(['A', 'B']);
    expect(ordine(2).sessioni).toEqual(['B', 'A']);
    expect(ordine(3).A[0]).toBe('A2');
  });
});

describe('F4 nel protocollo (al posto di A3)', () => {
  it('la sessione A è A1, A2, F4, A4 e B2', () => {
    expect(SESSIONI.A).toEqual(['A1', 'A2', 'F4', 'A4', 'B2']);
  });
  it('versione completa: 6 prove per carico, 36 passi, metà sostituzioni divise tra i due intervalli', () => {
    for (const carico of [2, 3]) {
      const prove = Fi('visuospaziale', carico, false);
      expect(prove).toHaveLength(6);
      const passi = prove.flatMap((p) => p.passi);
      expect(passi).toHaveLength(36);
      const sost = passi.filter((p) => p.operazione === 'sostituzione');
      expect(sost).toHaveLength(18);
      expect(sost.filter((p) => p.intervallo === 200)).toHaveLength(9);
      // in ogni istante due disegni non occupano la stessa casella
      for (const p of prove) expect(new Set(p.finali).size).toBe(carico);
    }
  });
});

describe('span senza interruzione (a1-0.6, a2-0.6)', () => {
  it('con stop disattivato somministra tutte le lunghezze anche dopo due errori', () => {
    const errori = [{ lunghezza: 3, corretta: false }, { lunghezza: 3, corretta: false }];
    expect(prossimaProvaSpan(3, 8, errori, 3, false)).toEqual({ lunghezza: 4, indice: 0 });
    const tutte = [];
    for (let l = 3; l <= 8; l++) tutte.push({ lunghezza: l, corretta: false }, { lunghezza: l, corretta: false });
    expect(prossimaProvaSpan(3, 8, tutte, 3, false)).toBeNull();
  });
  it('i dati vecchi senza il campo stop restano con interruzione', () => {
    expect(conStopSpan({})).toBe(true);
    expect(conStopSpan({ stop: 0 })).toBe(false);
  });
  it('massimo per parte: inverso a 8, le altre a 9; dati senza il campo usano il massimo comune', () => {
    const cfg = { massimo: 9, massimo_inverso: 8 };
    expect(massimoParteSpan(cfg, 'diretto')).toBe(9);
    expect(massimoParteSpan(cfg, 'inverso')).toBe(8);
    expect(massimoParteSpan(cfg, 'crescente')).toBe(9);
    expect(massimoParteSpan({ massimo: 9 }, 'inverso')).toBe(9);
  });
});

describe('B1 con ricompensa sociale (b1-0.6)', () => {
  it('il volto sorridente e il neutro sono disegni distinti', () => {
    expect(STIMOLI.volto(100, 40, 20, true)).toContain('volto-sorridente');
    expect(STIMOLI.volto(100, 40, 20, false)).toContain('volto-neutro');
    expect(STIMOLI.volto(100, 40, 20, true)).not.toBe(STIMOLI.volto(100, 40, 20, false));
  });
});
