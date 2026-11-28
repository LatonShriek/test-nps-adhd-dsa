import { interoCasuale, mescola, quota, serie } from '../statistica.js';
import { proveValide } from '../origine.js';

export function generaProveDurata(e, t, n, r) {
  return mescola(
    e,
    t.flatMap((e) =>
      n.flatMap((t) =>
        serie(r, (n) => ({
          regolare: e,
          livello: t,
          segno: n % 2 ? -1 : 1,
        })),
      ),
    ),
  );
}

export function sequenzaSuoni(e, t, n, r, i, a, o) {
  let s = () => (t.regolare ? a : interoCasuale(e, r, i)),
    c = [
      {
        t: 0,
        hz: o,
      },
    ];
  for (let e = 1; e < 5; e++)
    c.push({
      t: c[e - 1].t + s(),
      hz: o,
    });
  let l = c[4].t + s();
  return (
    n === `durata`
      ? c.push(
          {
            t: l,
            hz: o,
          },
          {
            t: l + a,
            hz: o,
          },
          {
            t: l + a + Math.round(a * (1 + (t.segno * t.livello) / 100)),
            hz: o,
          },
        )
      : c.push(
          {
            t: l,
            hz: o,
          },
          {
            t: l + a,
            hz: Math.round(o * 2 ** ((t.segno * t.livello) / 1200) * 100) / 100,
          },
        ),
    c
  );
}

export const CAMPI_AUDIO = [
  {
    id: `base`,
    nome: `Intervallo di base (ms)`,
    valore: 500,
    origine: [`PDF`],
  },
  {
    id: `irrMin`,
    nome: `Contesto irregolare: minimo (ms)`,
    valore: 350,
    origine: [`PDF`],
  },
  {
    id: `irrMax`,
    nome: `Contesto irregolare: massimo (ms)`,
    valore: 650,
    origine: [`PDF`],
  },
  {
    id: `durata`,
    nome: `Durata di ogni bip (ms)`,
    valore: 30,
    origine: [`PDF`],
  },
  {
    id: `hz`,
    nome: `Frequenza (Hz)`,
    valore: 1e3,
    origine: [`PDF`],
  },
  {
    id: `intervallo`,
    nome: `Intervallo dopo la risposta (ms)`,
    valore: 800,
    origine: [`C`],
  },
];

export const accuratezza = (e, t) => {
  let n = proveValide(e).filter(t);
  return quota(n.filter((e) => e.corretta).length, n.length);
};

export const accuratezzaIrregolare = (e) => accuratezza(e, (e) => e.contesto === `irregolare`);
