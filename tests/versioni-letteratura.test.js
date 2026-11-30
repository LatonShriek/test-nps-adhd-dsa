// Regole introdotte il 30/11/2026 (vedi docs/MODIFICHE.md).
import { describe, expect, it } from 'vitest';
import { generaProveDurata, sequenzaSuoni, BASI_B4 } from '../src/domain/prove/b4.js';
import { indiciPreparazione, categoriaRisposta } from '../src/domain/prove/b5.js';
import { generaScelte, indiciAttesa, durateAttesa } from '../src/domain/prove/b2.js';
import { indiciStop } from '../src/domain/prove/a4.js';
import { generatoreCasuale } from '../src/domain/statistica.js';
import { contrastiPerCodice, avvisiPerCodice } from '../src/domain/sessione/contrasti.js';
import { consegnaPerEta } from '../src/domain/sessione/consegne.js';
import { SESSIONI } from '../src/domain/sessione/ordine.js';
import { controllaDatiSeduta, controllaPartecipante, datiSedutaMancanti } from '../src/domain/sessione/partecipante.js';
import { COMPITI, trovaCompito } from '../src/tasks/registro.js';

const caso = () => generatoreCasuale(7);
const CFG = { scarto: 15, bipMin: 8, bipMax: 11, hz: 1000 };
const intervalli = (s) => s.slice(1).map((x, i) => x.t - s[i].t);

describe('B4: una sola sequenza, confronto tra le ultime due pause', () => {
  const prove = generaProveDurata(caso(), [true, false], [15, 30, 45], 10);
  it('in ogni contesto e livello: 5 più lunghe, 5 più corte, ogni ritmo di base 2 volte', () => {
    expect(prove).toHaveLength(60);
    for (const regolare of [true, false])
      for (const livello of [15, 30, 45]) {
        const cella = prove.filter((p) => p.regolare === regolare && p.livello === livello);
        expect(cella.filter((p) => p.segno > 0)).toHaveLength(5);
        for (const base of BASI_B4) expect(cella.filter((p) => p.base === base)).toHaveLength(2);
      }
  });
  it('regolare: tutte le pause uguali alla base tranne l’ultima', () => {
    const s = sequenzaSuoni(caso(), { regolare: true, livello: 30, segno: 1, base: 470 }, 'durata', CFG);
    const iv = intervalli(s);
    expect(s.length).toBeGreaterThanOrEqual(8);
    expect(s.length).toBeLessThanOrEqual(11);
    expect(new Set(iv.slice(0, -1))).toEqual(new Set([470]));
    expect(iv.at(-1)).toBe(611);
  });
  it('irregolare: pause entro ±15%, anche la penultima; l’ultima è riferita alla penultima', () => {
    const c = caso();
    const penultime = new Set();
    for (let i = 0; i < 200; i++) {
      const iv = intervalli(sequenzaSuoni(c, { regolare: false, livello: 45, segno: -1, base: 500 }, 'durata', CFG));
      for (const x of iv.slice(0, -1)) expect(x >= 425 && x <= 575).toBe(true);
      expect(iv.at(-1)).toBe(Math.round(iv.at(-2) * 0.55));
      penultime.add(iv.at(-2));
    }
    expect(penultime.size).toBeGreaterThan(20);
  });
  it('B4c: pause tutte irregolari, cambia solo l’altezza dell’ultimo bip', () => {
    const s = sequenzaSuoni(caso(), { regolare: false, livello: 100, segno: 1, base: 500 }, 'altezza', CFG);
    for (const x of intervalli(s)) expect(x >= 425 && x <= 575).toBe(true);
    expect(s.slice(0, -1).every((x) => x.hz === 1000)).toBe(true);
    expect(s.at(-1).hz).toBeCloseTo(1059.46, 1);
  });
});

describe('B5: risposta semplice, attese 1, 2, 3 s', () => {
  const p = (attesa_ms, precedente_ms, rt_ms) => ({ categoria: 'corretta', attesa_ms, precedente_ms, rt_ms });
  const seduta = {
    config: { attese: '1000, 2000, 3000' },
    prove: [p(1000, 3000, 500), p(1000, 1000, 400), p(3000, 3000, 380), p(3000, 1000, 360), p(2000, 2000, 390)],
  };
  it('effetto sequenziale anche alla sola attesa corta', () => {
    const r = indiciPreparazione(seduta);
    expect(r.sequenzialeCorta).toBe(100);
    expect(r.effettoFP).toBe(450 - 370);
  });
  it('valide da 200 ms; prima è anticipazione', () => {
    expect(categoriaRisposta(199, 0, 'tocca', 'tocca', 200)).toBe('anticipazione');
    expect(categoriaRisposta(200, 0, 'tocca', 'tocca', 200)).toBe('corretta');
  });
  it('120 prove e un solo pulsante dichiarati nelle impostazioni', () => {
    const c = Object.fromEntries(trovaCompito('b5').campi(10).map((x) => [x.id, x.valore]));
    expect(c.attese).toBe('1000, 2000, 3000');
    expect(c.perAttesa * c.blocchi * 3).toBe(120);
  });
});

describe('B2: due condizioni della stessa scelta', () => {
  const cfg = { attesaBreve: 2, attesaLunga: 30 };
  it('«accorcia»: dopo la scelta piccola non c’è altra attesa; «uguale»: sempre 30 s in tutto', () => {
    expect(durateAttesa('accorcia', 'subito', cfg)).toEqual({ prima: 2, dopo: 0 });
    expect(durateAttesa('uguale', 'subito', cfg)).toEqual({ prima: 2, dopo: 28 });
    for (const c of ['accorcia', 'uguale']) expect(durateAttesa(c, 'dopo', cfg)).toEqual({ prima: 30, dopo: 0 });
  });
  it('lati bilanciati e indici per condizione', () => {
    expect(generaScelte(caso(), 10).filter((x) => x.subitoA === 'destra')).toHaveLength(5);
    const q = (condizione, scelta) => ({ condizione, scelta });
    const r = indiciAttesa({
      prove: [q('accorcia', 'subito'), q('accorcia', 'dopo'), q('uguale', 'dopo'), q('uguale', 'dopo')],
    });
    expect(r).toMatchObject({ accorcia: 0.5, uguale: 1, differenza: 0.5 });
  });
  it('è nella batteria per 6–17 anni; dieci compiti nelle due sessioni', () => {
    expect(trovaCompito('b2').eta).toEqual([6, 17]);
    expect([...SESSIONI.A, ...SESSIONI.B].sort()).toEqual(COMPITI.map((c) => c.codice).sort());
    expect(COMPITI).toHaveLength(10);
  });
});

describe('A4: il filtro 150–3000 ms non tocca l’SSRT', () => {
  const go = (rt_ms) => ({ stop: false, rt_ms, corretta: true });
  const seduta = {
    config: { ssdMin: 50, ssdMax: 900 },
    prove: [go(100), go(400), go(500), { stop: true, rt_ms: 90, ssd_ms: 50 }, { stop: true, rt_ms: null, ssd_ms: 50 }],
  };
  it('media dei go filtrata, integrazione su tutti i go con risposta', () => {
    const r = indiciStop(seduta);
    expect(r.mediaGo).toBe(450);
    expect(r.tr).toBe(400);
  });
});

describe('contrasti: versioni e avvisi', () => {
  const s = (versioneCompito) => ({
    codice: 'P1', test: 'b3', gruppo: 'protocollo', esito: 'conclusa', creata: '2026-11-30',
    versioneCompito, config: {}, extra: {}, segnalazioni: ['prova di segnalazione'], prove: [],
  });
  it('una versione diversa da quella attuale non entra', () => {
    expect(contrastiPerCodice([s('b3-vecchia')], trovaCompito)).toEqual([]);
  });
  it('le segnalazioni compaiono accanto al codice', () => {
    expect(avvisiPerCodice([s(trovaCompito('b3').versione)], trovaCompito)[0][2]).toContain('prova di segnalazione');
  });
});

describe('consegne per età', () => {
  it('fino a 8 anni la versione semplice, poi quella standard', () => {
    for (const id of ['a4', 'b1', 'b2', 'b3', 'b4', 'b4c', 'b5']) {
      const c = trovaCompito(id);
      expect(consegnaPerEta(c, 8)).not.toBe(c.consegna);
      expect(consegnaPerEta(c, 9)).toBe(c.consegna);
    }
  });
});

describe('dati della seduta e punteggi in cartella', () => {
  it('ora del farmaco controllata; in fase studio la risposta è richiesta', () => {
    expect(controllaDatiSeduta({})).toEqual([]);
    expect(controllaDatiSeduta({ farmacoOggi: 'si', farmacoOra: '25:00' })).toHaveLength(1);
    expect(controllaDatiSeduta({ farmacoOggi: 'si', farmacoOra: '07:30' })).toEqual([]);
    expect(datiSedutaMancanti({})).toHaveLength(1);
    expect(datiSedutaMancanti({ farmacoOggi: 'si' })).toHaveLength(1);
    expect(datiSedutaMancanti({ farmacoOggi: 'no' })).toEqual([]);
  });
  it('i campi BIA accettano testi più lunghi, gli altri no', () => {
    const lungo = 'x'.repeat(100);
    expect(controllaPartecipante({ codice: 'P1', covariate: { biaPunteggi: lungo } })).toEqual([]);
    expect(controllaPartecipante({ codice: 'P1', covariate: { lettura: lungo } })).toHaveLength(1);
  });
});
