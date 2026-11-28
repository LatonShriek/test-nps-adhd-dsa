import { COVARIATE } from '../../domain/sessione/partecipante.js';
import { componiCsv } from './csv.js';

export function csvPartecipanti(elenco) {
  return componiCsv([
    ['codice', 'sesso', 'gruppo', 'operatore_id', ...COVARIATE.map((c) => c.id)],
    ...elenco.map((p) => [p.codice, p.sesso, p.gruppo, p.operatoreId, ...COVARIATE.map((c) => p.covariate?.[c.id] ?? '')]),
  ]);
}
