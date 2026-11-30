// Scheda del partecipante: solo codice pseudonimo e covariate previste dal protocollo.
export const GRUPPI = [
  ['', 'non indicato'],
  ['adhd', 'ADHD'],
  ['dsa', 'DSA'],
  ['adhd+dsa', 'ADHD e DSA'],
  ['clinico-senza-diagnosi', 'valutato, senza diagnosi'],
  ['scuola', 'scuola, non in carico'],
];
// Campi brevi e strutturati: niente note libere, per non registrare dati identificativi.
export const COVARIATE = [
  { id: 'qi', nome: 'QI o Raven: punteggio', tipo: 'numero' },
  { id: 'qiStrumento', nome: 'Strumento usato per QI/Raven', tipo: 'testo' },
  { id: 'studiGenitori', nome: 'Anni di studio dei genitori (media)', tipo: 'numero' },
  { id: 'farmaco', nome: 'Farmaco (sostanza)', tipo: 'testo' },
  { id: 'farmacoDose', nome: 'Dose (mg)', tipo: 'numero' },
  { id: 'scalaSintomi', nome: 'Scala dei sintomi: nome', tipo: 'testo' },
  { id: 'scalaPunteggio', nome: 'Scala dei sintomi: punteggio', tipo: 'numero' },
  { id: 'lettura', nome: 'Lettura: punteggio (strumento nel protocollo)', tipo: 'testo' },
  { id: 'calcolo', nome: 'Calcolo: punteggio (strumento nel protocollo)', tipo: 'testo' },
  { id: 'familiaritaTablet', nome: 'Familiarità col tablet (1–5)', tipo: 'scala' },
  { id: 'sottotipoDsa', nome: 'DSA: codici dei disturbi (es. F81.0)', tipo: 'testo' },
  { id: 'scrittura', nome: 'Scrittura: punteggio (con strumento)', tipo: 'testo' },
  // Punteggi già presenti in cartella: non si ripetono le valutazioni. Mesi trascorsi, mai date.
  { id: 'wiscVersione', nome: 'Cartella · scala Wechsler usata (es. WISC-V)', tipo: 'testo' },
  { id: 'wiscQit', nome: 'Cartella · Wechsler QIT', tipo: 'numero' },
  { id: 'wiscIcv', nome: 'Cartella · Wechsler ICV', tipo: 'numero' },
  { id: 'wiscIvs', nome: 'Cartella · Wechsler IVS', tipo: 'numero' },
  { id: 'wiscIrf', nome: 'Cartella · Wechsler IRF', tipo: 'numero' },
  { id: 'wiscIml', nome: 'Cartella · Wechsler IML', tipo: 'numero' },
  { id: 'wiscIve', nome: 'Cartella · Wechsler IVE', tipo: 'numero' },
  { id: 'wiscMesi', nome: 'Cartella · mesi dalla scala Wechsler', tipo: 'numero' },
  { id: 'biaPunteggi', nome: 'Cartella · BIA: prove e punteggi', tipo: 'testo', max: 200 },
  { id: 'biaMesi', nome: 'Cartella · mesi dalla BIA', tipo: 'numero' },
  { id: 'nepsyPunteggi', nome: 'Cartella · NEPSY-II: prove e punteggi', tipo: 'testo', max: 200 },
  { id: 'nepsyMesi', nome: 'Cartella · mesi dalla NEPSY-II', tipo: 'numero' },
];

// Dati che cambiano da un incontro all'altro: si chiedono a ogni prova.
export const DATI_SEDUTA = [
  { id: 'farmacoOggi', nome: 'Farmaco per ADHD assunto oggi', opzioni: [['', 'non rilevato'], ['no', 'no'], ['si', 'sì']] },
  { id: 'farmacoOra', nome: 'Se sì: ora dell’assunzione (hh:mm)' },
  { id: 'stanchezza', nome: 'Stanchezza riferita prima della prova (1–5)', opzioni: [['', 'non rilevata'], ...['1', '2', '3', '4', '5'].map((v) => [v, v])] },
];

// Si controlla solo il formato: i dati mancanti non impediscono la prova.
export function controllaDatiSeduta({ farmacoOra = '' }) {
  return farmacoOra && !/^([01]?\d|2[0-3]):[0-5]\d$/.test(farmacoOra) ? ['Ora del farmaco: formato hh:mm.'] : [];
}

export function datiSedutaMancanti({ farmacoOggi = '', farmacoOra = '' }) {
  if (!farmacoOggi) return ['farmaco di oggi non rilevato'];
  return farmacoOggi === 'si' && !farmacoOra ? ['ora di assunzione del farmaco non rilevata'] : [];
}

export const codiceValido = (c) => /^[A-Za-z0-9_-]{2,20}$/.test(c);

export function controllaPartecipante({ codice, covariate = {} }) {
  const errori = [];
  if (!codiceValido(codice)) errori.push('Il codice deve avere 2-20 caratteri (lettere, numeri, trattino).');
  for (const c of COVARIATE) {
    const v = String(covariate[c.id] ?? '').trim();
    if (!v) continue;
    if (c.tipo === 'numero' && !Number.isFinite(Number(v.replace(',', '.')))) errori.push(`${c.nome}: serve un numero.`);
    if (c.tipo === 'scala' && !/^[1-5]$/.test(v)) errori.push(`${c.nome}: da 1 a 5.`);
    if (v.length > (c.max ?? 40)) errori.push(`${c.nome}: al massimo ${c.max ?? 40} caratteri.`);
  }
  return errori;
}
