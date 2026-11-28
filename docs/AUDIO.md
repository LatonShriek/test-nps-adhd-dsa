# Registrazioni audio

## Cifre (obbligatorie per A1)
- Nove file: `1.wav`, `2.wav`, … `9.wav` (va bene anche `.mp3`). Il file `1` contiene la parola "uno".
- Stessa persona, stessa seduta, stesso microfono, stanza silenziosa.
- Voce neutra, stessa intonazione per tutte (senza il tono di fine elenco).
- Togli il silenzio all'inizio e alla fine. Ogni file deve durare **meno di 1 secondo** (si presenta una cifra al secondo); se è più lungo, l'app lo segnala nella prova.
- Rendi simile il volume dei nove file.
- Su GitHub: apri `src/assets/audio/cifre/` → **Add file → Upload files** → **Commit changes**. Cloudflare ripubblica l'app.
- Poi ascolta A1 in cuffia sul tablet, cifra per cifra.

L'app registra con ogni prova un'impronta dei nove file: se cambi una registrazione si vede nei dati. **Non cambiare le registrazioni durante la raccolta.**
Le registrazioni sono incluse nell'app pubblicata: chi ha l'indirizzo può scaricarle.

## Parole e cifre del modulo memoria di lavoro (facoltative)
Senza registrazioni il modulo usa la voce sintetica del dispositivo (solo per il collaudo; serve una voce italiana installata).
La voce registrata si usa solo se **tutte** le parole richieste dal compito hanno un file in `src/assets/audio/parole/` (le cifre vengono da `cifre/`).
Nome del file: la parola (`casa.wav`); gli spazi diventano `_`; la seconda voce usa il prefisso `b_` (`b_casa.wav`).
L'elenco delle parole è in `src/domain/memoria/materiale.js`.
