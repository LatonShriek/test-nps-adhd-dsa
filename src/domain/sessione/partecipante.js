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
  { id: 'farmacoOra', nome: 'Ora dell’ultima assunzione (hh:mm)', tipo: 'testo' },
  { id: 'scalaSintomi', nome: 'Scala dei sintomi: nome', tipo: 'testo' },
  { id: 'scalaPunteggio', nome: 'Scala dei sintomi: punteggio', tipo: 'numero' },
  { id: 'lettura', nome: 'Lettura: punteggio (strumento nel protocollo)', tipo: 'testo' },
  { id: 'calcolo', nome: 'Calcolo: punteggio (strumento nel protocollo)', tipo: 'testo' },
  { id: 'familiaritaTablet', nome: 'Familiarità col tablet (1–5)', tipo: 'scala' },
];

export const codiceValido = (c) => /^[A-Za-z0-9_-]{2,20}$/.test(c);

export function controllaPartecipante({ codice, covariate = {} }) {
  const errori = [];
  if (!codiceValido(codice)) errori.push('Il codice deve avere 2-20 caratteri (lettere, numeri, trattino).');
  for (const c of COVARIATE) {
    const v = String(covariate[c.id] ?? '').trim();
    if (!v) continue;
    if (c.tipo === 'numero' && !Number.isFinite(Number(v.replace(',', '.')))) errori.push(`${c.nome}: serve un numero.`);
    if (c.tipo === 'scala' && !/^[1-5]$/.test(v)) errori.push(`${c.nome}: da 1 a 5.`);
    if (v.length > 40) errori.push(`${c.nome}: al massimo 40 caratteri.`);
  }
  return errori;
}
