import { generatoreCasuale } from '../statistica.js';

export const Jn = (e) => {
  let t = 0x811c9dc5;
  for (let n of e) ((t ^= n.charCodeAt(0)), (t = Math.imul(t, 16777619)));
  return t >>> 0;
};

export const V = (e) => generatoreCasuale(Jn(`ricerca-1:${e}`));

export const H = (e, t) => {
  if (!t.length) throw Error(`lista vuota`);
  return t[Math.floor(e() * t.length)];
};
