import { NOME_VELOCITA_B1, NOME_VELOCITA_B5 } from '../prove/velocita.js';
// Contrasti del protocollo calcolabili dentro l'app (K2 richiede i punteggi z dei controlli: si fa fuori).
export const NOMI_CONTRASTI = ['K1', 'K3 (ms)', 'K4', 'K5', 'K6'];

export const NOMI_VELOCITA = ['B5 (ms)', 'B1 senza ricompensa (ms)'];
const SORGENTI_VELOCITA = [['b5', NOME_VELOCITA_B5], ['b1', NOME_VELOCITA_B1]];

// Le due mediane che entrano nell’indice esplorativo di velocità, per codice.
export function velocitaPerCodice(sedute, trovaCompito) {
  const utili = sedute.filter((s) => s.gruppo === 'protocollo' && s.esito === 'conclusa');
  return [...new Set(utili.map((s) => s.codice))].sort().map((codice) => [
    codice,
    ...SORGENTI_VELOCITA.map(([test, nome]) => {
      const ultima = utili
        .filter((s) => s.codice === codice && s.test === test)
        .sort((a, b) => b.creata.localeCompare(a.creata))[0];
      const v = ultima && trovaCompito(test).esiti(ultima).indici.find((i) => i.nome === nome)?.valore;
      return typeof v === 'number' ? v : null;
    }),
  ]);
}

export function contrastiPerCodice(sedute, trovaCompito) {
  const utili = sedute.filter((s) => s.gruppo === 'protocollo' && s.esito === 'conclusa');
  const codici = [...new Set(utili.map((s) => s.codice))].sort();
  return codici.map((codice) => {
    const indice = (test, inizio) => {
      const ultima = utili
        .filter((s) => s.codice === codice && s.test === test)
        .sort((a, b) => b.creata.localeCompare(a.creata))[0];
      if (!ultima) return null;
      const v = trovaCompito(test)
        .esiti(ultima)
        .indici.find((i) => i.nome.startsWith(inizio))?.valore;
      return typeof v === 'number' ? v : null;
    };
    const irregolare = indice('b4', 'accuratezza, contesto irregolare');
    const altezza = indice('b4c', 'accuratezza');
    return [
      codice,
      indice('a2', 'costo del riordinamento'),
      indice('a4', 'SSRT'),
      indice('b1', 'effetto ricompensa'),
      irregolare === null || altezza === null ? null : irregolare - altezza,
      indice('b3', 'asimmetria'),
    ];
  });
}
