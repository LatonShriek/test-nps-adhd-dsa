// Prova le regole del database su un Postgres vero (PGlite), con una finta tabella auth.users.
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { beforeAll, describe, expect, it } from 'vitest';
import { versoServer } from '../src/data/righe.js';

const ID = {
  anna: '00000000-0000-0000-0000-00000000000a',
  bruno: '00000000-0000-0000-0000-00000000000b',
  analista: '00000000-0000-0000-0000-00000000000c',
  admin: '00000000-0000-0000-0000-00000000000d',
  spento: '00000000-0000-0000-0000-00000000000e',
};
const SEDUTA = '11111111-1111-1111-1111-111111111111';
let db;

async function come(nome, sql, parametri = []) {
  await db.exec(`set role ${nome === 'anonimo' ? 'anon' : 'authenticated'}`);
  await db.query("select set_config('test.uid', $1, false)", [ID[nome] ?? '']);
  try {
    return await db.query(sql, parametri);
  } finally {
    await db.exec('reset role');
  }
}
const record = (cambi = {}) => ({
  id: SEDUTA, operatoreId: ID.anna, codice: 'P001', test: 'a4', versioneCompito: 'a4-0.2',
  versioneApp: '1.0.0', dimostrazione: true, esito: 'in corso', creata: '2026-11-28T10:00:00Z',
  revisione: 1, prove: [], note: '', inviato: false, ...cambi,
});
function invia(chi, r) {
  const riga = versoServer('sedute', r);
  const k = Object.keys(riga);
  return come(
    chi,
    `insert into public.sedute (${k}) values (${k.map((_, i) => `$${i + 1}`)})
     on conflict (id) do update set ${k.filter((x) => x !== 'id').map((x) => `${x} = excluded.${x}`)}`,
    k.map((x) => (x === 'dati' ? JSON.stringify(riga[x]) : riga[x])),
  );
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create schema auth;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create role anon; create role authenticated;
    grant usage on schema auth, public to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;`);
  const schema = readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8');
  await db.exec(schema);
  for (const [nome, id] of Object.entries(ID))
    await db.query('insert into auth.users values ($1, $2)', [id, `${nome}@esempio.it`]);
  await db.exec(schema); // rieseguibile
  await db.exec(`
    update public.profili set attivo = true where id in ('${ID.anna}', '${ID.bruno}');
    update public.profili set attivo = true, ruolo = 'analista' where id = '${ID.analista}';
    update public.profili set attivo = true, ruolo = 'amministratore' where id = '${ID.admin}';`);
}, 60000);

describe('regole di accesso del database', () => {
  it('un nuovo account è disattivato e non può scrivere', async () => {
    const r = await db.query('select attivo from public.profili where id = $1', [ID.spento]);
    expect(r.rows[0].attivo).toBe(false);
    await expect(invia('spento', record({ operatoreId: ID.spento }))).rejects.toThrow();
  });
  it('gli anonimi non leggono nulla', async () => {
    await expect(come('anonimo', 'select * from public.sedute')).rejects.toThrow(/permission denied/);
    expect((await come('anonimo', 'select public.ping() as p')).rows[0].p).toBe(1);
  });
  it('un esaminatore salva e aggiorna le proprie prove', async () => {
    await invia('anna', record());
    await invia('anna', record({ revisione: 2, esito: 'conclusa', prove: [{ a: 1 }] }));
    expect((await come('anna', 'select * from public.sedute')).rows).toHaveLength(1);
  });
  it('un altro esaminatore non vede e non modifica', async () => {
    expect((await come('bruno', 'select * from public.sedute')).rows).toHaveLength(0);
    await expect(invia('bruno', record({ revisione: 9, operatoreId: ID.bruno }))).rejects.toThrow();
    await expect(invia('bruno', record({ id: crypto.randomUUID() }))).rejects.toThrow(/row-level/);
  });
  it('analista e amministratore leggono tutto; l’analista non scrive', async () => {
    expect((await come('analista', 'select * from public.sedute')).rows).toHaveLength(1);
    expect((await come('admin', 'select * from public.sedute')).rows).toHaveLength(1);
    await expect(invia('analista', record({ id: crypto.randomUUID(), operatoreId: ID.analista }))).rejects.toThrow();
  });
  it('a prova chiusa si cambiano le note ma non i dati grezzi', async () => {
    const chiusa = { esito: 'conclusa', prove: [{ a: 1 }] };
    await invia('anna', record({ ...chiusa, revisione: 3, note: 'ok' }));
    await expect(invia('anna', record({ ...chiusa, revisione: 4, prove: [{ a: 2 }] }))).rejects.toThrow(/grezzi/);
    await expect(invia('anna', record({ ...chiusa, revisione: 1 }))).rejects.toThrow(/più recente/);
  });
  it('nessuno cancella dall’app e nessuno si promuove da solo', async () => {
    for (const chi of ['anna', 'admin'])
      await expect(come(chi, 'delete from public.sedute')).rejects.toThrow(/permission denied/);
    await expect(come('anna', "update public.profili set ruolo = 'amministratore'")).rejects.toThrow(/permission denied/);
    await expect(come('anna', "update public.impostazioni set fase = 'studio'")).rejects.toThrow(/permission denied/);
  });
  it('in collaudo il server rifiuta prove vere; in studio le accetta', async () => {
    const vera = () => record({ id: crypto.randomUUID(), dimostrazione: false });
    await expect(invia('anna', vera())).rejects.toThrow(/collaudo/);
    await db.exec("update public.impostazioni set fase = 'studio'");
    await expect(invia('anna', vera())).resolves.toBeDefined();
  });
});
