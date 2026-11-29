import { proveValide } from '../origine.js';

export const W = (e, t = () => !0) => proveValide(e).filter(t);

export const q = (e) => (e === null ? null : Math.round(e));
