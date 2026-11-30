// Consegne semplificate fino a 8 anni [scelta di progetto: da verificare nella fase 0].
// A1, A2 e F4 sono lette dall'esaminatore e non hanno qui una variante.
const PICCOLI = {
  a4: 'Guarda la freccia e tocca subito il tasto dalla stessa parte. Se si accende il bordo arancione e senti un suono, non toccare. Non stare ad aspettarlo. Qualche volta non riuscirai a fermarti: va bene.',
  b1: 'Se vedi il cerchio, tocca subito il pulsante. Se vedi il triangolo, non toccare.',
  b2: 'Puoi scegliere 1 gettone e aspettare poco, oppure 2 gettoni e aspettare tanto. Scegli quello che vuoi: vanno bene tutti e due.',
  b3: 'Tocca una delle due figure. Poi vedi un gettone oppure un trattino. Una figura dà il gettone più spesso, ma non sempre. Prova a prendere tanti gettoni.',
  b4: 'Senti tanti bip. Tra un bip e l’altro c’è silenzio. Ascolta fino alla fine: l’ultimo silenzio è più lungo o più corto di quello prima?',
  b4c: 'Senti tanti bip. Ascolta fino alla fine: l’ultimo bip è più acuto, cioè più sottile, o più grave, cioè più grosso?',
  b5: 'Quando senti il suono, stai pronto. Appena vedi la freccia, tocca subito il pulsante. Non toccare prima.',
};

export const consegnaPerEta = (compito, anni) => (anni <= 8 && PICCOLI[compito.id]) || compito.consegna;
