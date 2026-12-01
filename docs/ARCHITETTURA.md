# Architettura

Vite + JavaScript (moduli ES), Vitest, PWA. Segue la guida di architettura delle altre app: interfaccia, logica pura e dati separati.

| Cartella | Contenuto | Regola |
|---|---|---|
| `src/domain/` | regole dei compiti, punteggi, sequenze, accesso | niente schermo, rete o database; niente import da `ui/` |
| `src/tasks/`, `src/memoria/` | svolgimento di ogni compito | usa `domain/` e `ui/` |
| `src/ui/` | schermate, area di prova (palco), stili | non conosce Supabase |
| `src/data/` | archivio sul tablet, invio, CSV | solo `adapters/supabase.js` importa Supabase |
| `src/app/` | avvio, accesso, navigazione, conduzione della prova | collega le parti |
| `supabase/` | schema e permessi del database | script rieseguibile |

Le regole su `domain/` e sull'adattatore sono controllate dai test.

## Dati
La prova è salvata sul tablet mentre si svolge, poi inviata. Il piano di una batteria resta solo sul tablet (`data/batterie.js`); al server arriva, dentro ogni prova, la sua posizione nella batteria. Ogni modifica aumenta `revisione`. Il server rifiuta revisioni più vecchie e modifiche ai dati grezzi di una prova chiusa. Dall'app non si cancella nulla dal server. Chi amministra il progetto Supabase può comunque modificare il database: per la tracciabilità conserva gli export datati.

## Limite di manutenzione (importante)
I sorgenti originali del prototipo non erano disponibili: la logica dei compiti è stata **ricostruita dal prototipo compilato**. Funzioni ed elementi principali hanno di nuovo nomi leggibili, ma in `tasks/`, `memoria/` e in parte di `domain/` e `ui/` molte **variabili locali e funzioni di supporto hanno ancora nomi di una o due lettere**. Accesso, dati, backend e struttura dell'app sono scritti in forma leggibile. Per lo stesso motivo alcuni file non seguono ancora in pieno le buone pratiche. Va rinominato a piccoli passi, un compito per volta, con test prima di toccare il codice.

## Cosa coprono i test
`tests/`: logica dei compiti principali (non esaustiva), accesso, archivio e invio, CSV, regole di struttura, permessi del database (con PGlite, un PostgreSQL di test: non è Supabase). Non coprono tempi, audio, grafica o tocco.
