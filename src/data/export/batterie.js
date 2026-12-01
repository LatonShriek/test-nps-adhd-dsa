import { componiCsv } from './csv.js';

// Una riga per compito: serve soprattutto per i compiti saltati, che non lasciano prove.
export const csvBatterie = (elenco) =>
  componiCsv([
    ['codice', 'batteria_id', 'creata', 'sessione', 'numero_rotazione', 'ordine_proposto', 'ordine', 'compito', 'posizione', 'stato', 'chiusa'],
    ...elenco.flatMap((b) =>
      b.ordine.map((c, i) => [
        b.codice, b.id, b.creata, b.sessione, b.numero, b.ordineProposto.join(' '), b.ordine.join(' '),
        c, i + 1, b.stati[c], b.chiusa ? 'si' : 'no',
      ]),
    ),
  ]);
