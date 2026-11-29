// Regole della cronologia delle schermate (puro: nessun accesso al browser).
const chiave = (voce) => JSON.stringify([voce.nome, voce.argomenti]);

// Decide che cosa fare quando l'app chiede una schermata.
// - stessa schermata di adesso (aggiornamento): si sostituisce, senza nuovo passo;
// - schermata già attraversata (es. «Torna all'inizio»): si torna indietro fino a lì;
// - altrimenti: nuovo passo.
export function decidiPasso(voci, indice, voce) {
  const cercata = chiave(voce);
  if (chiave(voci[indice]) === cercata) return { tipo: 'sostituisci' };
  for (let j = indice - 1; j >= 0; j--)
    if (voci[j] && chiave(voci[j]) === cercata) return { tipo: 'torna', passi: j - indice };
  return { tipo: 'aggiungi' };
}
