import { riepilogoInvio } from '../src/domain/sessione/invio.js';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { apriMemoria } from '../src/data/adapters/memoria.js';
import { creaArchivio } from '../src/data/archivio.js';
import { creaSincronizzatore } from '../src/data/sync.js';
import { versoServer, daServer } from '../src/data/righe.js';
import { profiloValido, offlineConsentito, puoSomministrare } from '../src/domain/sessione/accesso.js';
import { controllaPartecipante } from '../src/domain/sessione/partecipante.js';
import { leggiImpostazioni, nuovaSeduta, controllaEta } from '../src/domain/sessione/preparazione.js';
import { cellaCsv } from '../src/domain/csv.js';

const tutti = (cartella) =>
  readdirSync(cartella).flatMap((n) => {
    const p = join(cartella, n);
    return statSync(p).isDirectory() ? tutti(p) : p.endsWith('.js') ? [p] : [];
  });

describe('accesso', () => {
  const profilo = { ruolo: 'esaminatore', attivo: true };
  it('serve un profilo attivo con ruolo noto', () => {
    expect(profiloValido(profilo)).toBe(true);
    expect(profiloValido({ ...profilo, attivo: false })).toBe(false);
    expect(profiloValido({ ...profilo, ruolo: 'altro' })).toBe(false);
    expect(puoSomministrare('analista')).toBe(false);
  });
  it('senza rete vale solo per i giorni previsti', () => {
    const memoria = { id: 'a', profilo, verificatoIl: 0 };
    expect(offlineConsentito(memoria, 'a', 13 * 86400000, 14)).toBe(true);
    expect(offlineConsentito(memoria, 'a', 15 * 86400000, 14)).toBe(false);
    expect(offlineConsentito(memoria, 'b', 1, 14)).toBe(false);
  });
});

describe('archivio e invio', () => {
  const prepara = () => {
    const ad = apriMemoria();
    return { ad, anna: creaArchivio(ad, 'anna'), bruno: creaArchivio(ad, 'bruno') };
  };
  it('su un tablet condiviso ognuno vede solo i propri dati', async () => {
    const { anna, bruno } = prepara();
    await anna.salva({ id: '1', codice: 'P1' });
    await anna.salvaPartecipante({ codice: 'P1' });
    expect(await bruno.tutti()).toHaveLength(0);
    expect(await bruno.partecipanti()).toHaveLength(0);
    expect(await bruno.eliminaInviata('1')).toBe(false);
  });
  it('si toglie dal tablet solo ciò che è sul server', async () => {
    const { anna } = prepara();
    await anna.salva({ id: '1', codice: 'P1' });
    expect(await anna.eliminaInviata('1')).toBe(false);
    await creaSincronizzatore(anna, { invia: async () => {} }, () => true).sincronizza();
    expect(await anna.eliminaInviata('1')).toBe(true);
  });
  it('un errore lascia il record in coda e lo spiega', async () => {
    const { anna } = prepara();
    await anna.salva({ id: '1', codice: 'P1' });
    const remoto = { invia: async () => Promise.reject(new Error('rifiutato')) };
    const esito = await creaSincronizzatore(anna, remoto, () => true).sincronizza();
    expect(esito.rimasti).toBe(1);
    expect((await anna.daInviare())[0][1].erroreInvio).toBe('rifiutato');
  });
  it('una modifica fatta durante l’invio non risulta inviata', async () => {
    const { anna } = prepara();
    const seduta = { id: '1', codice: 'P1' };
    await anna.salva(seduta);
    const remoto = { invia: async () => anna.salva(seduta) };
    expect((await creaSincronizzatore(anna, remoto, () => true).sincronizza()).rimasti).toBe(1);
  });
  it('ciò che si salva durante un invio parte subito con un secondo giro', async () => {
    const { anna } = prepara();
    await anna.salva({ id: '1', codice: 'P1' });
    const inviati = [];
    let sincronizzatore = null;
    const remoto = {
      invia: async (_, r) => {
        inviati.push(r.id);
        if (r.id !== '1') return;
        await anna.salva({ id: '2', codice: 'P2' });
        sincronizzatore.sincronizza();
      },
    };
    sincronizzatore = creaSincronizzatore(anna, remoto, () => true);
    expect(await sincronizzatore.sincronizza()).toMatchObject({ inviati: 2, rimasti: 0 });
    expect(inviati).toEqual(['1', '2']);
  });
  it('spiega che cosa resta da inviare e perché', () => {
    const attesa = [['sedute', {}], ['partecipanti', {}]];
    expect(riepilogoInvio([], { conServer: true, inLinea: true }).allerta).toBe(false);
    expect(riepilogoInvio(attesa, { conServer: true, inLinea: false }).titolo).toBe('Da inviare: 1 prova e 1 scheda partecipante.');
    expect(riepilogoInvio(attesa, { conServer: true, inLinea: false }).spiegazione).toContain('senza rete');
    expect(riepilogoInvio([['sedute', { erroreInvio: 'x' }]], { conServer: true, inLinea: true }).spiegazione).toContain('non è riuscito');
    expect(riepilogoInvio([], { conServer: false, inLinea: true }).allerta).toBe(true);
  });
  it('senza rete non invia nulla; le righe non portano lo stato locale', async () => {
    const { anna } = prepara();
    await anna.salva({ id: '1', codice: 'P1' });
    expect((await creaSincronizzatore(anna, {}, () => false).sincronizza()).inviati).toBe(0);
    const riga = versoServer('sedute', { id: '1', operatoreId: 'anna', codice: 'P1', inviato: false, erroreInvio: '' });
    expect(riga.dati).not.toHaveProperty('inviato');
    expect(daServer(riga).operatoreId).toBe('anna');
  });
});

describe('inserimenti', () => {
  it('rifiuta codici non pseudonimi e testi lunghi', () => {
    expect(controllaPartecipante({ codice: 'Mario Rossi' })).not.toHaveLength(0);
    expect(controllaPartecipante({ codice: 'P001', covariate: { farmaco: 'x'.repeat(41) } })).toHaveLength(1);
    expect(controllaPartecipante({ codice: 'P001', covariate: { qi: '98', familiaritaTablet: '4' } })).toEqual([]);
  });
  it('registra le impostazioni modificate', () => {
    const campi = [{ id: 'n', nome: 'N', valore: 50 }, { id: 'l', nome: 'L', valore: '1, 2' }];
    expect(leggiImpostazioni(campi, ['10', '1, 2'])).toMatchObject({ config: { n: 10 }, modificate: ['n'], errori: [] });
    expect(leggiImpostazioni(campi, ['abc', 'x']).errori).toHaveLength(2);
    expect(controllaEta(5, 12, [6, 17])).toHaveLength(2);
    expect(() => nuovaSeduta({}, { codice: 'a b' })).toThrow();
  });
  it('il CSV non esegue formule', () => {
    expect(cellaCsv('=1+1')).not.toMatch(/^=/);
  });
});

describe('regole di struttura', () => {
  const file = tutti('src');
  it('il dominio non usa pagina, rete o schermate', () => {
    for (const f of file.filter((x) => x.startsWith(join('src', 'domain')))) {
      const testo = readFileSync(f, 'utf8');
      expect(testo, f).not.toMatch(/\bdocument\.|\bwindow\.|\bfetch\(/);
      expect(testo, f).not.toMatch(/from '[./]*(ui|tasks|app|data|memoria)\/(?!.*domain)/);
    }
  });
  it('solo l’adattatore conosce Supabase', () => {
    for (const f of file) if (!f.endsWith(join('adapters', 'supabase.js')))
      expect(readFileSync(f, 'utf8'), f).not.toContain('@supabase/supabase-js');
  });
  it('nel protocollo non restano personaggi infantili in consegne e stimoli', () => {
    // I nomi di animali usati come parole nel materiale di memoria non rientrano in questa regola.
    for (const f of file.filter((x) => !x.includes('memoria')))
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/\b(pesce(?!`)|stella|stelle|fantasma|animaletto|lucciola|tartaruga|lepre|bolla)\b/i);
  });
});
