# Registrazioni audio

## Stato attuale: voce PROVVISORIA (29/11/2026)
L’app usa file audio solo per le nove cifre di A1, in `src/assets/audio/cifre/`. Sono sintesi vocale, creata per il collaudo. **Non usarli per la raccolta dati.**
- Modello: Kokoro-82M (licenza Apache 2.0, https://huggingface.co/hexgrad/Kokoro-82M), usato con `kokoro-onnx`; voce `if_sara`.
- Volume pareggiato e silenzi tagliati; ogni cifra dura meno di 1 secondo.

### Controllo fatto e suoi limiti
Nessun controllo di ascolto da parte di una persona risulta registrato. È stato usato un riconoscitore automatico (Whisper small), che con le parole isolate sbaglia spesso anche per limiti propri.
- 7 cifre su 9 riconosciute isolate; «sette» confermata con una variante più lenta (0,88). «uno» non è riconosciuta da sola, lo è dentro la sequenza «1 5 3».
- In sequenza: 7 gruppi su 9 trascritti esattamente.
- **Da ascoltare per prima:** `uno` (`cifre/1.wav`).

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
