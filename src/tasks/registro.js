import { compitoA1 } from './a1.js';
import { compitoA2 } from './a2.js';
import { compitoA4 } from './a4.js';
import { compitoB1 } from './b1.js';
import { compitoB2 } from './b2.js';
import { compitoB3 } from './b3.js';
import { compitoB4, compitoB4c } from './b4.js';
import { compitoB5 } from './b5.js';
import { compitoCF } from './cuori-fiori.js';
import { compitoF4Protocollo } from '../memoria/f4.js';

export const COMPITI = [
  compitoA1,
  compitoA2,
  compitoF4Protocollo,
  compitoA4,
  compitoB1,
  compitoB2,
  compitoB3,
  compitoB4,
  compitoB4c,
  compitoB5,
  compitoCF,
];

export const trovaCompito = (e) => COMPITI.find((t) => t.id === e);
