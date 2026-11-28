// Valori che cambiano tra collaudo e studio. Le chiavi stanno in .env.local o in Cloudflare Pages.
const env = import.meta.env;
export const CONFIG = {
  versioneApp: '1.0.0',
  supabaseUrl: env.VITE_SUPABASE_URL ?? '',
  supabaseChiave: env.VITE_SUPABASE_ANON_KEY ?? '',
  // 'collaudo' (predefinito): solo prove tecniche o dati inventati. 'studio': dopo le autorizzazioni.
  fase: env.VITE_FASE === 'studio' ? 'studio' : 'collaudo',
  // Accesso senza server: funziona solo con `npm run dev`, mai nella versione pubblicata.
  senzaServer: env.DEV && env.VITE_SENZA_SERVER === '1',
  // Per quanti giorni si può lavorare senza rete dopo l'ultima verifica dell'account [scelta di progetto].
  giorniOffline: 14,
};
export const configurato = () => Boolean(CONFIG.supabaseUrl && CONFIG.supabaseChiave);
