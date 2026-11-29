# Registro delle modifiche (tracciabilità per la tesi)

## 29/11/2026, sera – Protocollo unico e indice di velocità
**Decisioni dell’autore:** togliere F1A, F1B, F1C, F2, F3 e F4 verbale (sostituisce la decisione del 28/11 di tenerli in un modulo di ricerca); aggiungere l’indice esplorativo di velocità; B5 senza etichetta di circuito.

- Tolti i compiti del modulo di ricerca, il relativo codice e le parole registrate. Restano A1, A2, F4, A4, B1, B2, B3, B4, B4c, B5. Il codice tolto è recuperabile dal commit `75988c6`.
- F4 spaziale: codice semplificato togliendo il ramo verbale. Versione `f4-0.1-provvisoria` invariata: un test confronta sequenze e ordine delle domande con un’impronta presa prima della modifica; stimoli, tempi e punteggi non sono cambiati.
- Le eventuali prove dei compiti tolti già salvate non hanno più indici: se ne possono scaricare le prove.
- Velocità (punteggio nuovo): B1 e B5 riportano la mediana dei tempi corretti (B1: go con risposta nei blocchi senza ricompensa). Nuove versioni `b1-0.3-provvisoria` e `b5-0.3-provvisoria`; stimoli, tempi e raccolta dati invariati. In «Contrasti per codice» le due mediane sono affiancate. L’eventuale combinazione si calcola fuori dall’app. A4 escluso.
- Aperto: soglie di affidabilità e correlazione per combinare le due mediane, da fissare prima di vedere i dati.

**Controlli:** test automatici e compilazione superati; in un browser senza schermo F4 «breve» eseguito dall’inizio ai risultati. Non provato su tablet vero.

## 29/11/2026 – Tasto Indietro e voci provvisorie
**Richieste dell'autore:** pulsante Indietro in ogni pagina, con lo stesso comportamento del tasto del browser; voci provvisorie di sintesi dove manca l'audio.

**Indietro**
- Ogni schermata, tranne accesso e schermata iniziale (non ne hanno una precedente), ha «Indietro». Torna alla schermata da cui si è arrivati, come il tasto del browser (prima andava a una destinazione fissa).
- Durante un test il tasto del browser non cambia schermata. Se è in corso una prova apre la pausa dell'esaminatore: la prova è annullata, registrata e ripetuta. Tra una prova e l'altra non fa nulla.

**Voci (cambia lo stimolo)**
- Cifre di A1 e parole del modulo memoria di lavoro: file di sintesi vocale **provvisori** (vedi `AUDIO.md`, anche per i limiti del controllo). A1 non è più bloccato.
- Nuove versioni: `a1-span-0.3-provvisoria`, `r1a`, `r1b`, `r1c`, `r2`, `r3`, `r4` → `0.2-provvisoria`. `f4` (solo spaziale) invariato. Prima, il modulo usava la voce del dispositivo.
- Nessun cambiamento a tempi e punteggi.

**Controlli:** 47 test automatici superati; compilazione riuscita; in un browser senza schermo: navigazione, Indietro durante A1, decodifica di tutti i file audio. Non ascoltati da una persona; non provati su tablet vero.

## 28/11/2026, 23 circa – Cloudflare Workers e scaricamento a pagine
- Aggiunto `wrangler.jsonc` (soli file statici, cartella `dist`); riscritta la Parte 3 di `BACKEND.md` per Workers. Provato solo con `wrangler deploy --dry-run`, non con un account vero.
- Corretto lo scaricamento dal server oltre 500 righe: l'ordinamento ora è univoco, così le pagine non ripetono né saltano righe.

## 28/11/2026, notte – F4 al posto di A3
**Decisioni dell’autore:** togliere A3 e inserire **solo F4** come compito di aggiornamento; A1 e A2 restano (K1, K2); F1A–F3 restano nel modulo di ricerca; tra piano di tesi e protocollo **fa fede il protocollo**, con d = 0,4; i tempi di reazione non si aggiungono (domanda da porre al relatore). Ogni scelta va giustificata: nuovo documento `RAZIONALE.md`.

**Programma**
- A3 rimosso (tre file di codice). Le eventuali prove A3 già salvate non hanno più indici: se ne possono scaricare le prove.
- Nuovo `F4 · Aggiornamento visuospaziale` nel protocollo, versione `f4-0.1-provvisoria`, 6–17 anni, stesso motore del modulo (`r4-0.1-provvisoria`, invariato). La scelta del solo materiale spaziale è di Claude, **da confermare**.
- Sessione A: A1, A2, F4, A4.
- B1: cambiata solo la descrizione della correzione di d′, che citava A3.

**Scostamento dal protocollo scritto:** il protocollo prevede A3. Da riportare in tesi e pre-registrazione e da discutere con il relatore. K1–K6 non cambiano.

**Controlli:** 38 test automatici superati; compilazione riuscita; prova automatica nel browser, con versione breve, di F4 (protocollo e modulo) e A2. Non provati su tablet vero né con bambini.

Chiude i tre punti «Aperte» della sezione seguente.

## 28/11/2026, sera – decisioni dell’autore (collaudo)
**Modifiche al programma** (i dati di versioni diverse non vanno uniti):

| Compito | Versione | Modifica |
|---|---|---|
| A2 | `a2-0.4-provvisoria` | consegna: «tre giochi: prima di ognuno» diventa «tre prove: prima di ognuna» |
| B2 | `b2-0.3-provvisoria` | dopo «subito» compare il gettone e poi passa un’attesa pari a quella della scelta ritardata. Nuova colonna `attesa_dopo_subito_ms`. La consegna non annuncia la regola (punto aperto) |

**Approvate dall’autore, valori modificabili e non validati:** regole di A4, B1, B2, B3, B4, B4c e B5 come descritte nell’app, comprese le aggiunte di A4 elencate sotto; 30 prove di calibrazione in B1 e finestra di 2000 ms in B5 (per il collaudo).

**Rinviate:** differenze di durata di B4 a 6–8 anni (dopo il collaudo; la pausa resta com’è); livelli di altezza di B4c (da calibrare); consegne per età (dopo la prova di comprensione). La versione ipotetica di B2 è esclusa dal pilota.

**Differenza dichiarata dal protocollo (scelta di Claude su delega, modificabile):** B4 e B4c usano etichette dei tasti diverse, mentre il protocollo chiede gli stessi tasti.

**Aperte:** A3 (se togliere l’n-back), ruolo dei compiti di memoria di lavoro F1–F4 nella tesi, differenze tra piano di tesi e protocollo.

## 28/11/2026 – app 1.0.0 (collaudo)
**Struttura.** Prototipo trasformato in applicazione web con accesso, ruoli, archivio sul tablet, invio a Supabase, CSV. Logica dei compiti ricostruita dal prototipo compilato (vedi ARCHITETTURA.md).

**Stimoli resi neutri** (richiesta: non infantili, credibili anche per adolescenti). Tutti in versione `0.2-provvisoria`; i dati di versioni diverse non vanno uniti.

| Compito | Ora |
|---|---|
| A3 | quadrato bianco pieno |
| A4 | freccia; segnale di stop: cornice arancione e suono |
| B1 | cerchio = tocca, triangolo = non toccare; gettoni |
| B2 | gettoni |
| B3 | gettone o trattino grigio (nessun premio); una figura astratta sostituita |
| B4 | tasti con barra lunga e barra corta |
| B4c | tasti con freccia su e giù |
| B5 | segnale di preparazione e freccia |

Consegne: "in questo gioco" diventa "in questa prova". Nei materiali di memoria i nomi di animali restano come **parole**.

**Aggiunte in A4, proposte da Claude** [C] (approvate dall’autore la sera del 28/11):
- 12 prove di pratica solo con risposta, prima di introdurre lo stop (campo modificabile);
- frase: «A volte non riuscirai a fermarti: va bene, continua.»;
- riscontro tra i blocchi (promemoria al bambino, numeri all'esaminatore).

**Partecipanti:** 11 covariate e gruppo, esportati nel CSV.

**Rimasta invariata in questa versione:** la consegna di A2 diceva ancora «tre giochi» (modificata dopo, vedi sotto).

**Non realizzato:** consegne diverse per fascia d'età. Pausa di 3 minuti, premi non monetari e blocco del tablet restano all'esaminatore.

**Prima della raccolta:** ogni parametro provvisorio va confermato, e la versione dell'app va fissata e non più modificata.
