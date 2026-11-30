import { interoCasuale, mescola, quota, serie } from '../statistica.js';
import { proveValide } from '../origine.js';

// Una sola sequenza di bip: il bambino confronta l'ultima pausa con quella precedente.
// Ripreso da Teki et al., 2011 (adulti): ritmo di base diverso da prova a prova, irregolarità di circa ±15%.
export const BASI_B4 = [440, 470, 500, 530, 560];

export function generaProveDurata(caso, contesti, livelli, perCella) {
  return mescola(
    caso,
    contesti.flatMap((regolare) =>
      livelli.flatMap((livello) =>
        serie(perCella, (n) => ({
          regolare,
          livello,
          segno: n % 2 ? -1 : 1,
          base: BASI_B4[Math.floor(n / 2) % BASI_B4.length],
        })),
      ),
    ),
  );
}

export function sequenzaSuoni(caso, prova, tipo, cfg) {
  const hz = Number(cfg.hz);
  const quanti = interoCasuale(caso, Number(cfg.bipMin), Number(cfg.bipMax));
  const margine = (prova.base * Number(cfg.scarto)) / 100;
  const pausa = () =>
    prova.regolare ? prova.base : interoCasuale(caso, Math.ceil(prova.base - margine), Math.floor(prova.base + margine));
  const pause = serie(quanti - 1, pausa);
  if (tipo === 'durata') pause[pause.length - 1] = Math.round(pause.at(-2) * (1 + (prova.segno * prova.livello) / 100));
  const suoni = [{ t: 0, hz }];
  for (const p of pause) suoni.push({ t: suoni.at(-1).t + p, hz });
  if (tipo === 'altezza')
    suoni.at(-1).hz = Math.round(hz * 2 ** ((prova.segno * prova.livello) / 1200) * 100) / 100;
  return suoni;
}

export const CAMPI_AUDIO = [
  { id: 'scarto', nome: 'Contesto irregolare: scarto massimo dal ritmo di base (%)', valore: 15, origine: ['L'] },
  { id: 'bipMin', nome: 'Bip per sequenza: minimo', valore: 8, origine: ['L'] },
  { id: 'bipMax', nome: 'Bip per sequenza: massimo', valore: 11, origine: ['L'] },
  { id: 'durata', nome: 'Durata di ogni bip (ms)', valore: 30, origine: ['PDF'] },
  { id: 'hz', nome: 'Frequenza (Hz)', valore: 1000, origine: ['PDF'] },
  { id: 'intervallo', nome: 'Intervallo dopo la risposta (ms)', valore: 800, origine: ['C'] },
];

export const accuratezza = (e, t) => {
  let n = proveValide(e).filter(t);
  return quota(n.filter((e) => e.corretta).length, n.length);
};

export const accuratezzaIrregolare = (e) => accuratezza(e, (e) => e.contesto === `irregolare`);
