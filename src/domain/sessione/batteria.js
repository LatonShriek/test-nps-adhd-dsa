// Batteria: un elenco di compiti da svolgere di seguito, con lo stato di ciascuno. Logica pura.
import { SESSIONI, ordine as ordinePerNumero } from './ordine.js';

export const SCELTE_BATTERIA = [
  ['A', 'Sessione A'],
  ['B', 'Sessione B'],
  ['scelta', 'Solo alcuni compiti'],
];

export const STATI = { daFare: 'da fare', concluso: 'concluso', interrotto: 'interrotto', saltato: 'saltato' };

// Ordine proposto secondo la rotazione del numero progressivo. Per «solo alcuni» si parte
// dalla sessione che quel numero farebbe per prima e si tengono i compiti scelti.
export function ordineProposto(sessione, numero, scelti = []) {
  const o = ordinePerNumero(numero);
  if (sessione !== 'scelta') return [...o[sessione]];
  return o.sessioni.flatMap((s) => o[s]).filter((c) => scelti.includes(c));
}

export const compitiPossibili = () => [...SESSIONI.A, ...SESSIONI.B];

export function sposta(elenco, indice, passo) {
  const arrivo = indice + passo;
  if (arrivo < 0 || arrivo >= elenco.length) return [...elenco];
  const copia = [...elenco];
  [copia[indice], copia[arrivo]] = [copia[arrivo], copia[indice]];
  return copia;
}

export function nuovaBatteria({ id, codice, sessione, numero, proposto, scelto, creata }) {
  return {
    id,
    codice,
    sessione,
    numero,
    ordineProposto: [...proposto],
    ordine: [...scelto],
    stati: Object.fromEntries(scelto.map((c) => [c, STATI.daFare])),
    chiusa: false,
    creata,
  };
}

export const daFare = (b, codice) => b.stati[codice] === STATI.daFare || b.stati[codice] === STATI.interrotto;
export const prossimo = (b) => (b.chiusa ? null : (b.ordine.find((c) => daFare(b, c)) ?? null));
// Anche i saltati restano mancanti: la batteria si può riaprire finché non viene terminata.
export const daRiprendere = (b) => !b.chiusa && b.ordine.some((c) => b.stati[c] !== STATI.concluso);
export const ordineModificato = (b) => b.ordine.join() !== b.ordineProposto.join();

export const segna = (b, codice, stato) => ({ ...b, stati: { ...b.stati, [codice]: stato } });

// Si spostano solo i compiti ancora da fare, scambiandoli tra loro.
export function spostaDaFare(b, codice, passo) {
  const posti = b.ordine.map((c, i) => [c, i]).filter(([c]) => daFare(b, c));
  const qui = posti.findIndex(([c]) => c === codice);
  if (qui < 0 || !posti[qui + passo]) return b;
  return { ...b, ordine: sposta(b.ordine, posti[qui][1], posti[qui + passo][1] - posti[qui][1]) };
}

// Allinea gli stati alle prove salvate: serve se l'app si chiude prima di aggiornare il piano.
export function riconcilia(b, sedute) {
  let nuova = b;
  for (const codice of b.ordine) {
    if (nuova.stati[codice] === STATI.concluso) continue;
    const sue = sedute.filter((s) => s.extra?.batteria?.id === b.id && s.codiceTest === codice);
    if (sue.some((s) => s.esito === 'conclusa')) nuova = segna(nuova, codice, STATI.concluso);
    else if (nuova.stati[codice] === STATI.daFare && sue.some((s) => s.esito === 'interrotta'))
      nuova = segna(nuova, codice, STATI.interrotto);
  }
  return nuova;
}

// Ciò che ogni prova della batteria porta con sé (e arriva al server).
export function infoPerSeduta(b, codice, incontro) {
  return {
    id: b.id,
    sessione: b.sessione,
    numero_rotazione: b.numero,
    ordine_proposto: b.ordineProposto.join(' '),
    ordine: b.ordine.join(' '),
    ordine_modificato: ordineModificato(b),
    posizione: b.ordine.indexOf(codice) + 1,
    saltati_prima: b.ordine.filter((c) => b.stati[c] === STATI.saltato).join(' '),
    ripetizione_dopo_interruzione: b.stati[codice] === STATI.interrotto,
    incontro,
  };
}

// I dati dell'incontro valgono solo per la batteria e per il giorno in cui sono stati inseriti.
export const incontroValido = (incontro, batteriaId, giorno) =>
  Boolean(incontro) && incontro.batteriaId === batteriaId && incontro.giorno === giorno;
