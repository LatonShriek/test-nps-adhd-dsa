import { createClient } from '@supabase/supabase-js';
import { versoServer, daServer } from '../righe.js';

// Unico file che conosce Supabase. La chiave "anon" è pubblica: i permessi li applica il database (RLS).
export function creaRemoto(url, chiave) {
  const sb = createClient(url, chiave, { auth: { persistSession: true, autoRefreshToken: true } });
  const controlla = ({ data, error }) => {
    if (error) throw new Error(error.message);
    return data;
  };
  return {
    async accedi(email, password) {
      return controlla(await sb.auth.signInWithPassword({ email, password })).user;
    },
    async utente() {
      return (await sb.auth.getSession()).data.session?.user ?? null;
    },
    async profilo(id) {
      return controlla(await sb.from('profili').select('nome, ruolo, attivo').eq('id', id).maybeSingle());
    },
    async esci() {
      await sb.auth.signOut({ scope: 'local' });
    },
    async invia(deposito, record) {
      const conflitto = deposito === 'sedute' ? 'id' : 'operatore_id,codice';
      controlla(await sb.from(deposito).upsert(versoServer(deposito, record), { onConflict: conflitto }));
    },
    // Restituisce ciò che le regole del database permettono di leggere a questo account.
    async scarica(deposito) {
      const righe = [];
      for (let da = 0; ; da += 500) {
        const parte = controlla(
          await sb
            .from(deposito)
            .select('operatore_id, dati')
            .order('codice')
            .order(deposito === 'sedute' ? 'id' : 'operatore_id')
            .range(da, da + 499),
        );
        righe.push(...parte);
        if (parte.length < 500) break;
      }
      return righe.map(daServer);
    },
  };
}
