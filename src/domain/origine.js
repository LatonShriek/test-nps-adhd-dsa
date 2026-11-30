export const ORIGINI = {
  PDF: `dal protocollo pilota allegato`,
  L: `da una fonte consultata (spesso in estratto)`,
  C: `scelta di progetto da collaudare`,
  M: `conoscenza di Claude, da verificare su una fonte`,
  U: `confermata dall’autore domanda per domanda`,
  D: `proposta provvisoria su un punto aperto del registro (Schede B, documento non disponibile: non è una fonte), non confermata`,
};

export const proveValide = (e) => e.prove.filter((e) => !e.pratica && !e.annullata);

export const numero = (e, t) => Number(e[t]);
