# Backend: istruzioni passo per passo

Il *backend* è la parte che sta su un server: account e dati. Qui è **Supabase** (database e accessi). La pagina web è pubblicata da **Cloudflare Pages**. GitHub contiene solo il codice.

Dettagli di Supabase e Cloudflare controllati sulla loro documentazione il 28/11/2026 (link in fondo). Nomi di menu e prezzi possono cambiare. I passaggi **non sono stati provati su un progetto Supabase reale**: lo script del database è stato provato solo con un database di test in locale.

## A. Supabase
1. Su supabase.com crea un account e attiva l'autenticazione a due fattori del tuo account.
2. **New project**. Come regione scegli una regione **specifica nell'UE** (per esempio Central EU – Frankfurt, `eu-central-1`), **non** il gruppo generico "Europe", che comprende anche Londra e Zurigo. La regione non basta a dimostrare la conformità al GDPR.
3. Conserva la password del database in un gestore di password.
4. **Authentication → Sign In / Providers**: disattiva **Allow new users to sign up**. Così nessuno può registrarsi da solo. Lascia attivo l'accesso con email.
5. **SQL Editor → New query**: incolla tutto `supabase/schema.sql` → **Run**. Si può rieseguire senza cancellare dati.
6. **Authentication → Users → Add user → Create new user**: email e una password lunga, con la conferma automatica dell'email (*Auto confirm*) se proposta. **Non usare "Invite"**: l'app non ha la pagina per scegliere la password dall'invito. La password la scegli tu e la consegni all'operatore su un canale separato. Nell'app l'operatore non può cambiarla.
7. Ogni account nasce **disattivato**. In SQL Editor apri `supabase/amministrazione.sql`, copia **un comando per volta**, cambia l'email ed esegui. Prima il tuo (amministratore), poi gli altri (esaminatore o analista).
8. Prendi due valori: **Project URL** e la chiave **publishable** (nelle impostazioni delle API Keys; nei progetti più vecchi si chiama **anon**). La chiave **secret** / **service_role** non va mai nell'app, su GitHub o in chat.

## B. Cloudflare Pages
1. Account su dash.cloudflare.com, con due fattori.
2. **Workers & Pages → Create application → Pages → Connect to Git → GitHub**. Autorizza solo il repository `test-nps-adhd-dsa`.
3. Ramo di produzione: `main`. **Build command**: `npm run build`. **Build output directory**: `dist`.
4. Variabili (anche dopo, in **Settings → Variables and Secrets**):

| Nome | Valore |
|---|---|
| `VITE_SUPABASE_URL` | il Project URL |
| `VITE_SUPABASE_ANON_KEY` | la chiave publishable/anon |
| `VITE_FASE` | `collaudo` |
| `NODE_VERSION` | `22` |

5. **Save and Deploy**. Le variabili valgono dalla pubblicazione successiva: se le cambi, rifai il deploy.
6. Da ora ogni commit su GitHub ripubblica l'app. La nuova versione si attiva sul tablet quando l'app viene chiusa e riaperta. **Non pubblicare modifiche nei giorni di somministrazione.**

L'indirizzo è pubblico: chiunque vede la pagina di accesso e può scaricare il codice dell'app, **comprese le registrazioni audio**. I dati invece richiedono un account attivo (regole nel database). Come barriera ulteriore si può usare *Cloudflare Access* (da proteggere anche l'indirizzo principale, non solo le anteprime); aggiunge un secondo accesso e va verificato con l'uso senza rete. Non è necessario per il collaudo.

## C. Chiave per il keepalive
Nel repository GitHub: **Settings → Secrets and variables → Actions → New repository secret**:
`SUPABASE_URL` e `SUPABASE_ANON_KEY` (stessi valori di sopra). Poi **Actions → Keepalive Supabase → Run workflow**: deve diventare verde.

Supabase mette in pausa i progetti gratuiti con poca attività del database in 7 giorni, avvisando per email. Il flusso riduce il rischio ma **non è garantito**. Controlla le email; un progetto in pausa si riattiva con **Resume project**. GitHub può inoltre sospendere i flussi programmati nei repository inattivi: controlla la scheda Actions.

## D. Prove di sicurezza (obbligatorie, con dati inventati)
1. Crea due esaminatori di prova, A e B.
2. A esegue una prova e la invia. B accede e preme "Scarica dal server (CSV)": **non** deve vedere i dati di A.
3. Un account analista vede tutto ma non può somministrare.
4. Un account disattivato non entra.
5. In Supabase → Table Editor controlla che la riga di A esista.
6. Con `fase = 'collaudo'` il server rifiuta prove non di collaudo.

## E. Costi e copie di sicurezza
- Collaudo: piani gratuiti.
- Il piano gratuito di Supabase **non include copie di sicurezza automatiche** e può andare in pausa. Il piano Pro parte da circa 25 USD al mese, include copie giornaliere conservate 7 giorni e non va in pausa. Per la raccolta vera è consigliabile valutarlo.
- In ogni caso: dopo ogni giornata scarica i CSV e conservali nel luogo indicato dal piano di gestione dei dati.

## F. Dati personali
- Nell'app solo **codici pseudonimi** (2–20 caratteri, lettere, numeri, `-`, `_`). Mai nome, codice fiscale, data di nascita. Il controllo sul formato non impedisce di scrivere un nome: è una regola per gli operatori. Anche nelle note non vanno dati identificativi.
- La tabella codice–persona resta **fuori** dall'app.
- Età, covariate (QI, farmaco, ecc.) e risultati restano dati relativi a persone, in parte sulla salute e di minori: pseudonimo non vuol dire anonimo.
- Il tablet conserva dati anche senza rete: blocco schermo, un account per operatore, e "Togli dal tablet" dopo l'invio.
- La separazione tra operatori sul tablet è fatta dall'app, non è una cifratura.
- **Prima di qualunque partecipante reale**: parere etico, consenso e assenso, informativa, accordo sul trattamento con i fornitori, valutazione con il DPO.

## G. Passare allo studio (solo dopo le autorizzazioni)
1. Cancella i dati di collaudo (comando in `amministrazione.sql`, dopo averne scaricato copia).
2. SQL: `update public.impostazioni set fase = 'studio';`
3. Cloudflare: `VITE_FASE = studio`, nuovo deploy.
4. Sul tablet: chiudi e riapri l'app e controlla che l'avviso di collaudo sia cambiato.

## Fonti
- Pausa dei progetti: https://supabase.com/docs/guides/platform/free-project-pausing
- Regioni: https://supabase.com/docs/guides/platform/regions
- Registrazione utenti: https://supabase.com/docs/guides/auth/general-configuration
- Prezzi: https://supabase.com/pricing
- GDPR: https://supabase.com/docs/guides/security/gdpr-compliance
- Cloudflare Pages: https://developers.cloudflare.com/pages/get-started/guide/ e https://developers.cloudflare.com/pages/configuration/build-configuration/
