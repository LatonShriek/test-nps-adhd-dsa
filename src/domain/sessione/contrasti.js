import { NOME_VELOCITA_B1, NOME_VELOCITA_B5 } from '../prove/velocita.js';
// Contrasti del protocollo calcolabili dentro l'app (K2 richiede i punteggi z dei controlli: si fa fuori).
export const NOMI_CONTRASTI = ['K1', 'K3 (ms)', 'K4', 'K5', 'K6'];

export const NOMI_VELOCITA = ['B5 (ms)', 'B1 senza ricompensa (ms)'];
// Solo prove concluse con la versione attuale del compito: versioni diverse non si mescolano.
const utilizzabili = (sedute, trovaCompito) =>
  sedute.filter(
    (s) => s.gruppo === 'protocollo' && s.esito === 'conclusa' && trovaCompito(s.test)?.versione === s.versioneCompito,
  );
const piuRecente = (sedute, codice, test) =>
  sedute.filter((s) => s.codice === codice && s.test === test).sort((a, b) => b.creata.localeCompare(a.creata))[0];

// Per le sole sedute usate nei contrasti: [codice, compito, segnalazioni e controlli non superati].
export function avvisiPerCodice(sedute, trovaCompito) {
  const utili = utilizzabili(sedute, trovaCompito);
  const coppie = [...new Set(utili.map((s) => `${s.codice}|${s.test}`))].sort();
  return coppie.flatMap((coppia) => {
    const [codice, test] = coppia.split('|');
    const seduta = piuRecente(utili, codice, test);
    const compito = trovaCompito(test);
    const avvisi = [...(seduta.segnalazioni ?? []), ...compito.esiti(seduta).avvisi];
    return avvisi.length ? [[codice, compito.codice, avvisi.join(' | ')]] : [];
  });
}

const SORGENTI_VELOCITA = [['b5', NOME_VELOCITA_B5], ['b1', NOME_VELOCITA_B1]];

// Le due mediane che entrano nell’indice esplorativo di velocità, per codice.
export function velocitaPerCodice(sedute, trovaCompito) {
  const utili = utilizzabili(sedute, trovaCompito);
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
  const utili = utilizzabili(sedute, trovaCompito);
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
