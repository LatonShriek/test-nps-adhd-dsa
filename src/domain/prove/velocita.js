// Indice esplorativo di velocità di risposta, approvato dall’autore il 29/11/2026.
// Usa le mediane dei tempi corretti di B5 e di B1 senza ricompensa. A4 è escluso.
// La combinazione richiede i punteggi z sui controlli: si calcola fuori dall’app, come K2.
import { proveValide } from '../origine.js';
import { mediana, tempiAmmessi } from '../statistica.js';

const medianaTempi = (seduta, valida) =>
  mediana(tempiAmmessi(proveValide(seduta).filter(valida).map((p) => Number(p.rt_ms))));

export const NOME_VELOCITA_B1 = 'velocità: mediana TR go corretti senza ricompensa';
export const NOME_VELOCITA_B5 = 'velocità: mediana TR corretti';

export const velocitaB1 = (seduta) =>
  medianaTempi(seduta, (p) => p.condizione === 'neutro' && p.go === true && p.risposto === true);

export const velocitaB5 = (seduta) => medianaTempi(seduta, (p) => p.categoria === 'corretta');
