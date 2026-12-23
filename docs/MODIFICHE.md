# Registro delle modifiche (tracciabilità per la tesi)

## 20/12/2026 – B1 con ricompensa sociale (b1-0.6)
**Richiesta dell’autore:** nessun premio reale; adottare il feedback sociale al posto dei gettoni.

- B1 → `b1-0.6-provvisoria`: al posto del gettone compare un volto sorridente dopo la risposta che dà ricompensa (go sotto la soglia, no-go senza tocco); nella parte con ricompensa, negli altri casi compare un volto neutro; il contatore conta i volti. Suono 880 Hz, soglia, blocchi e punteggi invariati. Le condizioni restano chiamate `premio` e `neutro` nei dati, per non spezzare le versioni; nuovo extra `volti_sorridenti`.
- Origine: Kohls e colleghi 2009 (Behav Brain Funct 5:20, doi:10.1186/1744-9081-5-20; L, letto con strumento che riassume): go/no-go in 16 ragazzi con ADHD e 16 controlli di 8–13 anni; volto sorridente dopo inibizione corretta, neutro dopo falso allarme; ricompensa sociale e monetaria migliorano entrambe l’inibizione e la sociale più nell’ADHD. Scelte di progetto (C): disegno proprio del volto, neutro anche sui go lenti e sui mancati, testi in italiano, suono e contatore mantenuti.
- Non fatto: B2 (scelta con attesa) e B3 (apprendimento) restano con i gettoni, perché la fonte riguarda l’inibizione e non la scelta con ritardo né l’apprendimento. Non verificato: effetto di un volto in sessioni più lunghe, in 6–17 anni (la fonte è 8–13), affidabilità.
- Test: aggiunto uno; superati. Non provato su iPad né con bambini.

## 20/12/2026 – A1 e A2 senza interruzione (a1-span-0.5, a2-0.5)
**Richiesta dell’autore:** allungare A1 e A2, con un compromesso per avere più dati senza un tempo infinito.

- A1 → `a1-span-0.5-provvisoria`, A2 → `a2-0.5-provvisoria`: nuovo parametro `stop` (0): nessuna interruzione dopo due errori, si somministrano due sequenze per ogni lunghezza dalla partenza (2 a 6–8 anni, 3 dai 9; crescente e riordino da 3) fino al massimo di 9 (deciso dall’autore il 22/12/2026 dopo una prima versione con 8). Dati delle versioni 0.4 (senza campo `stop`) restano con interruzione.
- Origine: Wells et al. 2018 (34 bambini con ADHD di 8–13 anni): ignorata la regola di interruzione e somministrate tutte le prove (cifre in avanti 2–9, indietro 2–8, due prove per lunghezza); conteggio di ogni cifra in posizione corretta; α = 0,85 in avanti e 0,73 indietro; la validità di costrutto migliora solo con prove lunghe e conteggio per posizione insieme (L, letto). Il massimo 9 è quello del diretto in Wells; all’indietro Wells arriva a 8, quindi nelle parti crescente e riordino gli ultimi trial possono essere molto difficili (da verificare nel pilota). Valori di partenza: scelta di progetto (C, U).
- A1 → `a1-span-0.6-provvisoria`, A2 → `a2-0.6-provvisoria` (decisione dell’autore, 22/12/2026): massimo 9 per diretto e riordino/crescente, 8 per l’inverso (nuovo parametro `massimo_inverso`, origine L, U: Wells et al. 2018 arriva a 9 in avanti e a 8 all’indietro). Dati senza il campo usano il massimo comune. Per il crescente e il riordino resta 9 senza fonte letta (da verificare nel pilota); per A2 (materiale spaziale) nessuna fonte letta.
- Non verificato: per A2 (materiale spaziale) non c’è una fonte letta sul numero di sequenze; effetto di frustrazione nei bambini di 6 anni con sequenze oltre la loro capacità; durata complessiva (stima: A1 circa 40 sequenze, da misurare).
- Test: aggiunti due; 87 superati. Nessuna prova su iPad né con bambini.

## 20/12/2026 – Cuori e fiori (nuovo compito CF); nessun premio reale
**Richieste dell’autore:** costruire «cuori e fiori» con stimolo di 750 ms, blocchi più lunghi, ordine fisso dei blocchi; nessun premio ai bambini.

- Nuovo compito CF → `cf-0.1-provvisoria`, sessione B, 6–17 anni. Tre blocchi in ordine fisso: congruente (cuore: stessa parte), incongruente (fiore: parte opposta), misto. 40 prove per blocco (misto: 20 cuori e 20 fiori; metà per lato). Figura 750 ms, prova totale 1250 ms (intervallo 500 ms). Due pulsanti, sinistra e destra.
- Pratica: 6 prove con riscontro per congruente e incongruente, ripetute una volta se le corrette sono meno del 75%; nessuna pratica prima del misto.
- Punteggi: per blocco quota corrette, tempo mediano delle corrette (escluse risposte sotto 200 ms), quota anticipate; costo di interferenza (incongruente − congruente) e costo del misto (misto − incongruente), su accuratezza e su tempo. Primario: quota corrette nell’incongruente.
- Origine: Davidson et al. 2006, Neuropsychologia 44:2037-78, compito «Dots» (L, metodo letto con strumento che riassume le pagine, solo i primi 100.000 caratteri di 296.373): stimolo 750 ms da 7 anni, prova totale 1250 ms, intervallo 500 ms, 20 prove per blocco, ordine congruente-incongruente-misto, pratica con criterio 75–80%, misure percentuale corrette, tempo mediano, anticipate sotto 200 ms. Decisioni dell’autore (U): 750 ms a tutte le età, ordine fisso, sessione più lunga. Scelte di progetto (C): 40 prove per blocco (nel riferimento 20), due pulsanti a tocco, 6 prove di pratica (il numero per Dots non è indicato), definizione dei due costi, testi in italiano e disegni di cuore e fiore.
- Non verificato: affidabilità dei punteggi con 40 prove; accuratezza a 6 anni con 750 ms (nel riferimento 2.500 ms sotto i 7 anni); durata complessiva; tocco e schermo dell’iPad.
- Il compito si aggiunge alla sessione B: la batteria completa passa da 10 a 11 compiti (l’abstract ne prevede 10: da aggiornare). Il nucleo si somministra con «Solo alcuni compiti».
- Premio: nessun premio reale; i gettoni di B1 e B2 esistono solo sullo schermo. Corretto il testo in «mancante» di B1 e B2; stimoli, tempi e punteggi invariati, nessuna nuova versione.
- A1 e A2 invariati: la regola a due sequenze per lunghezza resta; i dati per posizione sono già salvati e si usano offline (accuratezza seriale).
- Test: 85 superati, tra cui un’esecuzione completa con palco simulato (120 prove valide). Compilazione ok. Non provato su iPad né con bambini.

## 20/12/2026 – B1: esporta il criterio c
**Richiesta dell’autore:** verificare che l’app salvi i dati per singola prova e, se manca qualcosa, aggiungerlo.

- Verifica: ogni compito salva già per prova tempo di risposta, risposta, condizione, blocco e ora; A4 salva anche il ritardo dello stop; il dispositivo (schermo, frequenza stimata, calibrazione) è salvato per prova. Mancava solo il criterio `c`, calcolato ma non esportato.
- B1 → `b1-0.5-provvisoria`: nuovo indice «criterio c» per condizione (neutro, premio), calcolato con la stessa correzione di d′ (`indiciSegnale`). Stimoli, tempi e punteggi esistenti invariati; la versione è nuova perché si aggiunge un punteggio.
- Origine: formula già presente nel codice (criterio della teoria della detezione del segnale, calcolato accanto a d′). Nessun parametro nuovo.
- Non fatto per mancanza di parametri con fonte letta: «cuori e fiori», sonda di stima del tempo in B2, filtro.

**Controlli:** vedi test in `tests/dominio.test.js`. Non provato su tablet vero.

## 09/12/2026 – Cifre visibili all’esaminatore in A1 e prove per partecipante
**Richieste dell’autore (dopo il collaudo di una collega):** mostrare all’esaminatore le cifre durante l’ascolto di A1; aggiungere l’elenco delle prove svolte per ogni codice.

- A1 → `a1-span-0.4-provvisoria`: durante l’ascolto e la digitazione lo schermo mostra la sequenza presentata (solo per l’esaminatore: il bambino ascolta e non guarda; la risposta attesa non compare). Audio, tempi, sequenze e punteggi invariati; risposta attesa ed esito restano nascosti. Dati di 0.3 e 0.4 non cambiano nei punteggi, ma la versione è nuova perché cambia la presentazione.
- Partecipanti: nuovo tasto «Prove svolte» per ogni codice, con data, test, esito, prove valide, stato di invio e accesso ai risultati. Nessun cambiamento ai dati.
- Non provato su tablet vero né con bambini.

## 30/11/2026, notte – Compiti riallineati a fonti e abstract della tesi
**Richiesta dell’autore:** applicare le proposte e adattare i compiti allo scopo, alla letteratura e all’abstract (10 compiti, 6–17 anni, due sessioni di 35–40 minuti, punteggi già in cartella). I valori nuovi **non sono validati**; dati di versioni diverse non vanno uniti.

| Compito | Versione | Modifica | Sostegno |
|---|---|---|---|
| B4 | `b4-0.3` | Una sola fila di 8–11 bip; ultima pausa contro penultima; base 440/470/500/530/560 ms; irregolare ±15%; due blocchi; differenze 15/30/45% | Teki et al., 2011 (18 adulti, clic di 0,5 ms; 15% regolare, 30% irregolare). Uguali differenze nei due contesti, 45% e uso nei bambini: scelte di progetto |
| B4c | `b4c-0.3` | Stessa fila irregolare; cambia l’altezza dell’ultimo bip; livelli 25/50/100 invariati (segnaposto) | Scelta di progetto |
| B5 | `b5-0.4` | Risposta semplice; attese 1/2/3 s; 120 prove; tono 1500 Hz 50 ms; intervallo 2 s; validi 200–2000 ms; nuovo indice: effetto sequenziale all’attesa corta; tutto esplorativo | Vallesi et al., 2016 (6–15 anni, computer). Tocco, freccia disegnata, crocetta, pratica e riscontro: adattamenti |
| B2 | `b2-0.4` | 1 gettone/2 s contro 2 gettoni/30 s; condizioni «accorcia» e «durata uguale», 10 scelte ciascuna; 6–17 anni; sessione A; tolta l’area sotto la curva | Marco et al., 2009 (riassunto: 6–17 anni, 2 s/1 punto, 30 s/2 punti, due condizioni). Numero di scelte, gettoni, ordine e testi: scelte di progetto. Sostituisce la decisione del 28/11 |
| A4 | `a4-0.3` | Media, DS e CV dei go: solo 150–3000 ms. SSRT invariato | Protocollo; guida di consenso 2019 |
| B1 | `b1-0.4` | CV, velocità e rallentamento: solo 150–3000 ms; nuovo indice «go premiati» | Protocollo; scelta di progetto |

**Procedure e dati:** consegne semplificate fino a 8 anni (A4, B1–B5; A1, A2, F4 lette dall’esaminatore, senza variante); farmaco di oggi, ora e stanchezza a ogni prova (obbligatorio il farmaco in fase studio); punteggi Wechsler, BIA e NEPSY-II dalla cartella (mesi trascorsi, mai date), codici DSA e scrittura; «Contrasti» usa solo la versione attuale ed elenca le segnalazioni.

**Non cambiati:** A1, A2, F4 (A3 non ripristinato: l’abstract prevede 10 compiti), B3.

**Aperto:** durata. Stima dai parametri e da tempi di risposta ipotizzati, senza istruzioni né pause: B1 9, B3 9, B4 8, B4c 4, B5 10 minuti = circa 40 minuti per la sessione B. Il limite di 35–40 minuti dell’abstract probabilmente non è rispettato: misurarlo in fase 0.

**Controlli:** 66 test e compilazione superati; A4, B1, B2, B4, B4c, B5 eseguiti in versione accorciata fino ai risultati in un browser senza schermo, con risposte casuali (corretto un errore audio di B5). Non provati audio reale, tempi, tocco, tablet o bambini.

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

## 01/12/2026 – Navigazione, partecipante minimo, prove libere
Richieste dell'autore. Stimoli, tempi e punteggi dei compiti non cambiano (versioni invariate).
- «Indietro» in alto in tutte le schermate tranne la home e l'accesso, e nella finestra prima di «Inizia» (non registra nulla). Durante una prova con partecipante resta la pausa dell'esaminatore.
- Partecipante: basta il codice; tasto «Salva e vai alle prove».
- Dati di oggi (farmaco, stanchezza): facoltativi. In fase «studio» il farmaco non rilevato non blocca più la prova: resta una segnalazione. Restano richiesti età, conferma e, nello studio, calibrazione.
- «Prove libere» (come gli esercizi liberi di TracciaN): senza partecipante, con tasto «Esci dalla prova». A differenza di una prova normale non vengono salvate né inviate; i risultati si possono scaricare alla fine.

## 01/12/2026 – «Indietro» durante ogni esercizio
Richiesta dell'autore. Stimoli, tempi e punteggi non cambiano.
- Un solo tasto «← Indietro», visibile durante ogni compito (con partecipante o in prova libera). Sostituisce «Esaminatore (tenere premuto)» e «Esci dalla prova»; anche il tasto Indietro del browser fa lo stesso.
- Se un tempo sta correndo, la prova in corso è annullata (e ripetuta se si continua). Altrimenti compare una conferma e nessuna nuova prova parte finché è aperta.
- «Esci e torna indietro» riporta alla schermata di partenza. Con partecipante quanto registrato resta, con esito «interrotta» (in «Dati»); non entra nei contrasti. Nelle prove libere non resta nulla.
- Corretto di conseguenza un difetto: la vecchia pausa premuta in alcune attese fuori dalle prove poteva fermare il compito con un errore.
- Il tasto basta un tocco: il bambino può premerlo per sbaglio (serve comunque la conferma per uscire, ma una prova in corso viene annullata). Da osservare in collaudo.

## 01/12/2026 – Batteria: più compiti di seguito
Richiesta dell'autore (proposta approvata). Stimoli, tempi e punteggi non cambiano (versioni invariate).
- «Avvia batteria» (home e protocollo) e «Batteria libera» (Prove libere): sessione A, sessione B o solo alcuni compiti. Ordine proposto dalla rotazione del numero progressivo, modificabile prima e durante.
- Età, dati di oggi e conferma si inseriscono una volta per incontro; sono richiesti di nuovo in un altro giorno o riaprendo l'app. Le covariate del partecipante sono copiate in ogni prova. I compiti usano le impostazioni standard per l'età.
- Dopo ogni compito: attenzione, motivazione, note; poi Continua, Pausa, Salta (annullabile con «Rimetti») o Termina (non cancella nulla). Un compito interrotto va ripetuto o saltato.
- Ogni prova registra nella colonna CSV `batteria`: identificativo, sessione, numero di rotazione, ordine proposto ed effettivo, posizione, saltati fino a quel momento, ripetizione dopo interruzione, giorno dell'incontro.
- Il piano (con i salti successivi all'ultima prova) resta solo sul tablet: si riprende solo da lì, con lo stesso operatore. Esportazione: «Batterie del tablet (CSV)» in «Dati». Cancellando i dati del browser il piano si perde; le prove già inviate restano sul server.
- Il numero proposto conta solo le batterie di quel tablet: nello studio va inserito il numero assegnato.
- Batteria libera: nulla salvato o inviato; si riprende solo ad app aperta.

## 01/12/2026 – Home semplificata e invio dei dati più chiaro
Richiesta dell'autore. Stimoli, tempi, punteggi, dati salvati e permessi del server non cambiano.
- Home: «Avvia batteria», «Compiti singoli», «Partecipanti». «Compiti singoli» riunisce «Protocollo» e «Prove libere». La batteria libera si sceglie dentro «Avvia batteria».
- Tolte le schermate «Ordine di sessioni e compiti» (l'ordine è proposto nella batteria) e «Contrasti per codice» (numeri senza norme, dai soli dati del tablet). Gli indici per prova restano nei CSV. Definizioni che l'app calcolava, per il piano di analisi: K1 = A2, costo del riordinamento; K3 = A4, SSRT; K4 = B1, effetto ricompensa; K5 = B4 accuratezza nel contesto irregolare meno accuratezza B4c; K6 = B3, asimmetria. Regola usata: ultima prova conclusa di ogni compito, versione attuale. Tolta anche la tabella delle mediane B5 e B1 per codice (restano gli indici dei compiti).
- «Dati e invio» in tre parti: stato dell'invio (che cosa manca e perché), prove sul tablet, file da scaricare con spiegazione. La home mostra lo stesso stato; entrambe si aggiornano dopo un invio.
- Corretto un difetto: ciò che veniva salvato mentre un invio era in corso poteva restare «da inviare» fino all'evento successivo. Ora parte con un secondo giro.
