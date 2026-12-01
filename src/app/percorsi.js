import { schermataInizio } from '../ui/screens/inizio.js';
import { schermataElenco } from '../ui/screens/elenco.js';
import { schermataCompito } from '../ui/screens/compito.js';
import { schermataPreparazione } from '../ui/screens/preparazione.js';
import { schermataRisultati } from '../ui/screens/risultati.js';
import { schermataPartecipanti } from '../ui/screens/partecipanti.js';
import { schermataDati } from '../ui/screens/dati.js';
import { schermataLibere, schermataLibera } from '../ui/screens/libera.js';
import { schermataBatteria } from '../ui/screens/batteria.js';
import { schermataPercorso } from '../ui/screens/percorso.js';
import { schermataCalibrazione } from '../ui/screens/calibrazione.js';
import { schermataOrdine, schermataContrasti } from '../ui/screens/protocollo.js';

export const SCHERMATE = {
  inizio: schermataInizio,
  elenco: schermataElenco,
  compito: schermataCompito,
  preparazione: schermataPreparazione,
  libere: schermataLibere,
  libera: schermataLibera,
  batteria: schermataBatteria,
  percorso: schermataPercorso,
  risultati: schermataRisultati,
  partecipanti: schermataPartecipanti,
  dati: schermataDati,
  calibrazione: schermataCalibrazione,
  ordine: schermataOrdine,
  contrasti: schermataContrasti,
};
