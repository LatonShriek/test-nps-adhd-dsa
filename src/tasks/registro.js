import { compitoA1 } from './a1.js';
import { compitoA2 } from './a2.js';
import { compitoA3 } from './a3.js';
import { compitoA4 } from './a4.js';
import { compitoB1 } from './b1.js';
import { compitoB2 } from './b2.js';
import { compitoB3 } from './b3.js';
import { compitoB4, compitoB4c } from './b4.js';
import { compitoB5 } from './b5.js';
import { compitoF1A } from '../memoria/f1a.js';
import { compitoF1B } from '../memoria/f1b.js';
import { compitoF1C } from '../memoria/f1c.js';
import { compitoF2 } from '../memoria/f2.js';
import { compitoF3 } from '../memoria/f3.js';
import { compitoF4 } from '../memoria/f4.js';

export const COMPITI = [
  compitoA1,
  compitoA2,
  compitoA3,
  compitoA4,
  compitoB1,
  compitoB2,
  compitoB3,
  compitoB4,
  compitoB4c,
  compitoB5,
  compitoF1A,
  compitoF1B,
  compitoF1C,
  compitoF2,
  compitoF3,
  compitoF4,
];

export const trovaCompito = (e) => COMPITI.find((t) => t.id === e);
