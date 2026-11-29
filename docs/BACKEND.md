# Mettere in funzione la batteria: GitHub, Supabase, Cloudflare

I nomi dei pulsanti sono in inglese perché i siti sono in inglese. Confrontati con le pagine di aiuto quando possibile, ma **la procedura non è stata provata con account veri**. Se una schermata è diversa, fai una foto coprendo password e chiavi.

**Usa solo dati inventati:** questa è una versione di collaudo.

## Prima di cominciare

| Sito | A cosa serve | Cosa ci metti |
|---|---|---|
| **GitHub** | Archivio del programma | I file ricevuti |
| **Supabase** | Il «backend»: chi può entrare e dove finiscono i dati | Un copia e incolla e gli utenti |
| **Cloudflare** | Pubblica il programma a un indirizzo web | Il collegamento a GitHub e quattro valori |

Fai le parti **nell'ordine**. Dopo ognuna c'è un **Controllo**: se non torna, fermati. Non devi installare nulla né usare il terminale.

## Parte 1 · GitHub: caricare il programma

1. Segui `README.md`, sezione «Caricare su GitHub dal sito». In breve: crea il repository privato `test-nps-adhd-dsa`, estrai i cinque zip, carica le cartelle una per volta, poi i file singoli, i quattro file che iniziano con un punto e per ultimo `index.html`.

**Controllo.** Vedi le cartelle `.github`, `docs`, `public`, `src`, `supabase`, `tests` e il file `index.html`. In **Actions**, l'ultima esecuzione di **Test** è verde (quelle precedenti al caricamento completo possono essere rosse).

## Parte 2 · Supabase: il backend

**Stato al 28/11/2026:** il progetto `test-nps-adhd-dsa` esiste già, le iscrizioni libere sono chiuse e il database risulta configurato. Salta 2A, 2B e 2C e **non creare un altro progetto**.

Tieni in un posto sicuro (non in chat):

| Voce | Dove si usa |
|---|---|
| Password del database | Solo da conservare |
| **Project URL** (`https://….supabase.co`) | Cloudflare e GitHub |
| **Publishable key** (`sb_publishable_…`) | Cloudflare e GitHub |

### 2A. Crea il progetto
1. Su supabase.com crea un account, entra e attiva la verifica in due passaggi.
2. **New project** (se serve, crea prima una *organization* con il piano gratuito).
3. Nome `test-nps`. Genera la password del database e conservala.
4. **Region**: tra le regioni specifiche scegli **Central EU (Frankfurt), `eu-central-1`**. Non la voce generica *Europe*, che comprende anche Londra e Zurigo.
5. Se compaiono opzioni di sicurezza: **Enable Data API** attivo. **Automatically expose new tables** può restare spento: lo script assegna i permessi che servono.
6. **Create new project** e attendi.

### 2B. Chiudi le iscrizioni libere
1. **Authentication → Sign In / Providers**.
2. Spegni **Allow new users to sign up** (salva se compare **Save**). Lascia attivo **Email**.

### 2C. Crea il database
1. Su GitHub apri `supabase/schema.sql` → **Copy raw file**.
2. In Supabase: **SQL Editor**, nuova query.
3. Incolla tutto → **Run**.
4. Se avvisa di operazioni distruttive, conferma (**solo per questo file**: le righe `drop` ricreano regole e automatismi, non cancellano dati).

**Controllo.** Nessun errore. In **Table Editor** ci sono `profili`, `impostazioni`, `partecipanti`, `sedute`.

### 2D. Crea il tuo accesso
1. **Authentication → Users**.
2. **Add user → Create new user**. **Non** usare *Send invitation*: l'app non ha la pagina per scegliere la password.
3. Email e password lunga e nuova: è quella con cui entrerai nell'app (dall'app non si cambia).
4. Lascia spuntato **Auto Confirm User** e conferma.
5. L'account nasce spento. In **SQL Editor**, nuova query, con **la tua email**:

```sql
update public.profili set ruolo = 'amministratore', attivo = true
where id = (select id from auth.users where email = 'tua@email.it');
```

6. Controlla:

```sql
select u.email, p.ruolo, p.attivo
from public.profili p join auth.users u on u.id = p.id;
```

**Controllo.** Nella tua riga: `amministratore` e `true`. Se è `false`, l'email nel primo comando non era identica.

Altri operatori: ripeti i passi 2–4, poi usa «Attivare un esaminatore» in `supabase/amministrazione.sql` (un comando per volta). Consegna la password su un canale separato.

### 2E. Copia i due valori
1. Nel progetto premi **Connect**: ci sono Project URL e publishable key. Le chiavi sono anche in **Settings → API Keys**. Nei progetti più vecchi la chiave pubblica si chiama **anon**.

**La chiave secret (`sb_secret_…`) o `service_role` non serve mai.** Non copiarla in Cloudflare, GitHub o chat.

## Parte 3 · Cloudflare: pubblicare l'app

Si usa **Cloudflare Workers** con soli file statici. Le impostazioni sono nel file `wrangler.jsonc`, nella cartella principale: deve essere su GitHub prima di cominciare.

1. dash.cloudflare.com: crea un account (resta sul piano Free), attiva la verifica in due passaggi.
2. **Workers & Pages → Create application** → scegli di importare un repository (**Import a repository**).
3. **GitHub**: autorizza **solo** `test-nps-adhd-dsa`.
4. Compila:

| Campo | Valore |
|---|---|
| Nome del progetto (Worker) | `test-nps-adhd-dsa` (identico a `name` in `wrangler.jsonc`) |
| Ramo di produzione | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

5. In **Build variables and secrets** (le variabili della *compilazione*, non quelle di esecuzione) aggiungi:

| Nome | Valore |
|---|---|
| `VITE_SUPABASE_URL` | il Project URL |
| `VITE_SUPABASE_ANON_KEY` | la publishable key |
| `VITE_FASE` | `collaudo` |
| `NODE_VERSION` | `22` |

6. Avvia la pubblicazione (**Deploy**).

**Controllo.** Nessun errore e compare un indirizzo `….workers.dev`. Salvalo. Se l'app si apre ma dice che il server non è configurato, le variabili sono nel posto sbagliato o la pubblicazione è precedente al loro inserimento.

Per correggere un valore: nelle impostazioni del Worker, sezione **Build**, variabili della compilazione; vale dalla pubblicazione successiva. Ogni modifica su GitHub ripubblica l'app: **non modificare nulla nei giorni di prova**. Sul tablet la nuova versione si attiva chiudendo e riaprendo l'app.

## Parte 4 · Prova di accesso

1. Apri l'indirizzo sul computer ed entra con l'accesso del punto 2D.
2. Crea un partecipante inventato (`PROVA01`).
3. Sul tablet apri lo stesso indirizzo, entra, **Calibra lo schermo** con un righello.
4. Fai una prova breve e controlla che risulti **inviata**.

**Controllo.** In Supabase → **Table Editor** → `sedute` c'è la tua prova.

Per A1 prima vanno registrate le cifre (`docs/AUDIO.md`).

## Parte 5 · Ridurre il rischio di pausa di Supabase

I progetti gratuiti vanno in pausa dopo 7 giorni di poca attività (arriva un'email). L'automatismo interroga il database ogni giorno: riduce il rischio, senza garanzie.

1. GitHub, nel repository: **Settings → Secrets and variables → Actions**.
2. **New repository secret**: nome `SUPABASE_URL`, valore il Project URL → **Add secret**.
3. Ripeti con `SUPABASE_ANON_KEY` e la publishable key.
4. **Actions → Keepalive Supabase → Run workflow**.

**Controllo.** Esecuzione verde. Controlla ogni tanto la scheda Actions.

## Se qualcosa non funziona

| Cosa vedi | Cosa controllare |
|---|---|
| **Test** rosso | Manca un file o c'è `src/src`. Copia il testo dell'errore |
| Pubblicazione fallita | `package.json` e `index.html` nella pagina principale; comando e cartella come in tabella |
| «Server non configurato» | Nomi delle variabili identici, poi nuova pubblicazione |
| Email o password rifiutate | Utente creato con **Create new user** e **Auto Confirm User** |
| Account non attivo | Controllo del punto 2D |
| Prova «non inviata» | Rete attiva, progetto non in pausa |
| Progetto in pausa | **Resume project** |

## Prove di sicurezza (con dati inventati, prima di usare l'app)
1. Crea due esaminatori di prova, A e B.
2. A esegue e invia una prova. B preme «Scarica dal server (CSV)»: **non** deve vedere i dati di A.
3. Un analista vede tutto ma non somministra.
4. Un account disattivato non entra.
5. In fase `collaudo` il server rifiuta prove non di collaudo.

## Indirizzo pubblico, costi, copie
- L'indirizzo `.workers.dev` è raggiungibile da chiunque lo conosca: vede la pagina di accesso e può scaricare il codice, **comprese le registrazioni audio**. I dati richiedono un account attivo.
- Collaudo: piani gratuiti. Il piano gratuito di Supabase non include copie di sicurezza automatiche. Il piano Pro (circa 25 USD al mese, copie giornaliere conservate 7 giorni; dato del 28/11/2026 da verificare) è da valutare per la raccolta vera.
- Dopo ogni giornata scarica i CSV e conservali dove indica il piano di gestione dei dati.

## Dati personali
- Nell'app solo **codici pseudonimi**; niente nomi, codici fiscali o date di nascita, neppure nelle note. La tabella codice–persona resta **fuori** dall'app.
- Pseudonimo non vuol dire anonimo: sono dati di minori, in parte sulla salute.
- Non caricare su GitHub CSV, copie dei dati, password o `.env.local`.
- Tablet con blocco schermo, un account per operatore, «Togli dal tablet» dopo l'invio. La separazione sul tablet non è una cifratura.
- La regione UE non basta per il GDPR. **Prima di qualunque partecipante reale**: parere etico, consenso e assenso, informativa, accordi con i fornitori, valutazione con il DPO.

## Passare allo studio (solo dopo le autorizzazioni)
1. Scarica una copia, poi cancella i dati di collaudo (comando in `amministrazione.sql`).
2. SQL: `update public.impostazioni set fase = 'studio';`
3. Cloudflare: `VITE_FASE` = `studio`, nuova pubblicazione.
4. Sul tablet chiudi e riapri l'app e controlla l'avviso.

## Fonti
- https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository
- https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets
- https://supabase.com/docs/guides/platform/regions
- https://supabase.com/docs/guides/getting-started/api-keys
- https://supabase.com/docs/guides/auth/general-configuration
- https://supabase.com/docs/guides/platform/free-project-pausing
- https://supabase.com/pricing
- https://developers.cloudflare.com/workers/ci-cd/builds/configuration/
- https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
