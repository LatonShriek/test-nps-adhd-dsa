# Registrazioni audio

## Stato attuale: voci PROVVISORIE (29/11/2026)
Tutti i file in `src/assets/audio/` sono sintesi vocale, creata per il collaudo. **Non usarli per la raccolta dati.**
- Modello: Kokoro-82M (licenza Apache 2.0, https://huggingface.co/hexgrad/Kokoro-82M), usato con `kokoro-onnx`.
- Prima voce e cifre: `if_sara` (femminile). Seconda voce (F1C, F2), file con prefisso `b_`: `im_nicola` (maschile).
- Volume pareggiato e silenzi tagliati; le cifre durano tutte meno di 1 secondo.

### Controllo fatto e suoi limiti
Nessuna persona ha ancora ascoltato i file. Sono stati fatti trascrivere a un riconoscitore automatico (Whisper small), che con le parole isolate sbaglia spesso anche per limiti propri: una parola non confermata può essere corretta, e una confermata può suonare innaturale.
- Confermate al momento della generazione: 204 file su 282; per alcune parole si è tenuta, tra più varianti, quella riconosciuta.
- Cifre di A1: 7 su 9 riconosciute isolate; «sette» confermata con una variante più lenta (0,88). «uno» non è riconosciuta da sola, lo è dentro la sequenza «1 5 3». In sequenza: 7 gruppi su 9 trascritti esattamente.

### Da ascoltare per prime (non confermate)
- `uno` (cifra, file `cifre/1.wav`).
- Prima voce: pane, nave, ruota, tazza, penna, carta, palla, foglia, sasso, pera, sciarpa, pala, ago, spugna, tetto, muro, strada, panca, bambola, trottola, gesso, cuscino, cassetto, imbuto, pentola, tovaglia, cappello, orologio, valigia, lampada, ventaglio, semaforo, vulcano, orso, pecora, oca, anatra, scimmia, foca, tappo, maniglia, gancio, molla, tubo.
- Seconda voce: pane, sole, nave, treno, ruota, tazza, corda, ramo, sasso, pera, scarpa, sciarpa, remo, rete, pala, pinza, ago, pettine, sapone, spugna, tetto, muro, panca, campana, flauto, bambola, trottola, dado, gesso, sette, otto, nove.

## Registrazioni definitive
### Cifre (A1)
- Nove file: `1.wav`, `2.wav`, … `9.wav` (va bene anche `.mp3`). Il file `1` contiene la parola "uno".
- Stessa persona, stessa seduta, stesso microfono, stanza silenziosa.
- Voce neutra, stessa intonazione per tutte (senza il tono di fine elenco).
- Togli il silenzio all'inizio e alla fine. Ogni file deve durare **meno di 1 secondo** (si presenta una cifra al secondo); se è più lungo, l'app lo segnala nella prova.
- Rendi simile il volume dei nove file.
- Sostituisci i file in `src/assets/audio/cifre/` (stessi nomi). Cambia la versione di A1 e annota la modifica in `docs/MODIFICHE.md`.
- Poi ascolta A1 in cuffia sul tablet, cifra per cifra.

L'app registra con ogni prova di A1 un'impronta dei nove file: se cambi una registrazione si vede nei dati. **Non cambiare le registrazioni durante la raccolta.**
Le registrazioni sono incluse nell'app pubblicata: chi ha l'indirizzo può scaricarle.

### Parole e cifre del modulo memoria di lavoro
La voce da file si usa solo se **tutte** le parole richieste dal compito hanno un file in `src/assets/audio/parole/` (le cifre vengono da `cifre/`); altrimenti si usa la voce del dispositivo.
Nome del file: la parola; gli spazi diventano `_`; la seconda voce usa il prefisso `b_` (anche per le cifre: `b_uno`).
L'elenco delle parole è in `src/domain/memoria/materiale.js`.
