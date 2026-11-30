# Batteria ADHD/DSA

Applicazione web per tablet usata in una tesi. **Strumenti non validati, senza norme, nessuna interpretazione clinica.**
Finché non ci sono le autorizzazioni (etica, consenso, protezione dei dati) e la conferma dei parametri, si usa **solo in collaudo**: prove tecniche o dati inventati, nessun partecipante reale.

## Cosa contiene
- Protocollo: A1, A2, F4, A4, B2 (sessione A) e B1, B3, B4, B4c, B5 (sessione B). F4 ha sostituito A3 (n-back).
- Giustificazione scientifica e metodologica di ogni scelta: [`docs/RAZIONALE.md`](docs/RAZIONALE.md). *(Non ancora caricato su GitHub.)*
- Un solo protocollo: il modulo di ricerca sulla memoria di lavoro è stato tolto il 29/11.
- Tempi di risposta: mediane di B5 e di B1 senza ricompensa per un indice esplorativo di velocità.
- Accesso con email e password dell'operatore. Ruoli: amministratore, esaminatore, analista.
- Dati salvati sul tablet e inviati a Supabase quando c'è rete; esportazione CSV.

## Come metterla in funzione (nell'ordine)
1. **GitHub** (qui sotto): carica i file.
2. **Backend**: `docs/BACKEND.md` (Supabase, poi Cloudflare Workers).
3. **Audio**: ora ci sono voci sintetiche provvisorie. Prima della raccolta vanno sostituite (`docs/AUDIO.md`).
4. **Tablet**: apri l'indirizzo, accedi, "Calibra lo schermo" con un righello, aggiungi l'app alla schermata Home.
5. **Collaudo**: segui l'elenco in fondo a questa pagina.

## Caricare su GitHub dal sito (senza terminale)
Un *repository* è la cartella del progetto su GitHub. Un *commit* è il salvataggio di una modifica.

1. Su github.com: **New repository** → nome `test-nps-adhd-dsa` → **Private** → spunta **Add a README file** → **Create**.
2. GitHub **non apre gli zip**: decomprimi `test-nps-aggiornato.zip` sul computer in una cartella vuota. Non caricare lo zip.
3. Nel repository: **Add file → Upload files**. Trascina la **cartella intera** `src`. Nell'elenco i nomi devono iniziare con `src/` (non `src/src/`). Premi **Commit changes**. GitHub accetta al massimo 100 file per volta: carica **una cartella per volta**.
4. Ripeti per `public`, `supabase`, `tests`, `docs`. La cartella `supabase` va su GitHub come copia di riferimento (non contiene password né chiavi), ma **caricarla non configura il database**: lo script si incolla in Supabase, come spiegato in `docs/BACKEND.md`.
5. Carica i file singoli: `package.json`, `package-lock.json`, `vite.config.js`, `wrangler.jsonc`, `README.md`, `REGOLE_DI_LAVORO.md`, `CLAUDE.md`.
6. File che iniziano con un punto (spesso il computer li nasconde): usa **Add file → Create new file**, scrivi come nome il percorso completo e incolla il contenuto dalle copie in `docs/file-nascosti/`:
   - `.github/workflows/test.yml`
   - `.github/workflows/keepalive.yml`
   - `.gitignore`
   - `.env.example`
7. Per ultimo carica **`index.html`**.
8. Scheda **Actions**: il flusso "Test" deve diventare verde. Se è rosso, apri il passaggio fallito e copia l'errore.

**Non caricare mai** file CSV o copie con dati di partecipanti, né il file `.env.local`.

## Sul computer (facoltativo, serve Node.js 22)
    npm ci
    npm test        # test automatici
    npm run dev     # richiede .env.local (vedi .env.example)
    npm run build   # crea la cartella dist

Per provare l'interfaccia senza server, solo con `npm run dev`: aggiungi `VITE_SENZA_SERVER=1` in `.env.local`. Nella versione pubblicata non ha effetto.

## Collaudo su tablet vero (non ancora fatto)
- [ ] Calibrazione: il segmento misurato col righello corrisponde.
- [ ] Ogni compito dall'inizio ai risultati, con le impostazioni predefinite.
- [ ] Audio in cuffia: cifre (A1), toni (A4, B4, B4c). Volume e ritardi.
- [ ] Tempi: A4, B1, B5 misurano millisecondi; nel browser la precisione **non è stata verificata** su un dispositivo reale. Serve una verifica strumentale (fotodiodo o video ad alta frequenza) prima di usare i tempi di reazione nella tesi.
- [ ] Senza rete: eseguire una prova, riattivare la rete, controllare che risulti "inviata".
- [ ] Due account di prova: ciascun esaminatore vede solo i propri dati.
- [ ] CSV aperti e controllati su una prova eseguita a mano.
- [ ] Rotazione, notifiche e blocco schermo (usare Accesso guidato su iPad o il blocco app su Android).
