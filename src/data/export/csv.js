import { cellaCsv } from '../../domain/csv.js';
import { trovaCompito } from '../../tasks/registro.js';

export const componiCsv = (e) =>
  `﻿` +
  e.map((e) => e.map(cellaCsv).join(`;`)).join(`\r
`) +
  `\r
`;

export const COLONNE = [
  `codice`,
  `id_somministrazione`,
  `data`,
  `test`,
  `gruppo`,
  `collaudo`,
  `eta_anni`,
  `eta_mesi`,
  `sesso`,
  `modo_risposta`,
  `versione_app`,
  `versione_compito`,
  `seme`,
  `config`,
  `config_modificata`,
  `operatore_id`,
  `gruppo_partecipante`,
  `covariate`,
  `batteria`,
];

export const valoriBase = (e) => [
  e.codice,
  e.id,
  e.creata,
  e.codiceTest,
  e.gruppo,
  e.dimostrazione ? 'si' : 'no',
  e.etaAnni,
  e.etaMesi,
  e.sesso,
  e.modoRisposta,
  e.versioneApp,
  e.versioneCompito,
  e.seme,
  JSON.stringify(e.config),
  e.configModificata.join(` `),
  e.operatoreId,
  e.extra?.gruppoPartecipante ?? '',
  JSON.stringify(e.extra?.covariate ?? {}),
  e.extra?.batteria ? JSON.stringify(e.extra.batteria) : '',
];

export function csvIndici(e) {
  let t = [
    [...COLONNE, `esito`, `indice`, `ruolo`, `valore`, `unita`, `avvisi`, `attenzione_1_5`, `motivazione_1_5`, `note`],
  ];
  for (let n of e) {
    let e = trovaCompito(n.test)?.esiti(n) ?? {
        indici: [],
        avvisi: [],
      },
      r = e.indici.length
        ? e.indici
        : [
            {
              nome: ``,
              valore: null,
            },
          ];
    for (let i of r)
      t.push([
        ...valoriBase(n),
        n.esito,
        i.nome,
        `ruolo` in i ? i.ruolo : ``,
        i.valore,
        `unita` in i ? i.unita : ``,
        [...n.segnalazioni, ...e.avvisi].join(` | `),
        n.attenzione,
        n.motivazione,
        n.note,
      ]);
  }
  return componiCsv(t);
}

export function csvProve(e) {
  let t = [...new Set(e.flatMap((e) => e.prove.flatMap(Object.keys)))];
  return componiCsv([
    [...COLONNE, `n_riga`, ...t],
    ...e.flatMap((e) =>
      e.prove.map((n, r) => [...valoriBase(e), r + 1, ...t.map((e) => (typeof n[e] == `boolean` ? +!!n[e] : n[e]))]),
    ),
  ]);
}
