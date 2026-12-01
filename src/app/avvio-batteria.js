// Prepara e conduce un compito di una batteria, con i dati inseriti una sola volta per l'incontro.
import { nuovaSeduta, leggiImpostazioni } from '../domain/sessione/preparazione.js';
import { datiSedutaMancanti } from '../domain/sessione/partecipante.js';
import { STATI, infoPerSeduta, segna } from '../domain/sessione/batteria.js';
import { CONFIG } from '../config.js';
import { conduci } from './conduttore.js';

// Impostazioni standard del compito per quell'età (in batteria non si modificano).
export const impostazioniStandard = (compito, anni) => {
  const campi = compito.campi(anni);
  return leggiImpostazioni(campi, campi.map((c) => String(c.valore)));
};

export async function avviaDiBatteria(app, { batterie, batteria, compito, incontro, partecipante, libera }) {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
  } catch {
    // Lo schermo intero non è disponibile ovunque.
  }
  await new Promise((r) => setTimeout(r, 400));
  const { config, modificate } = impostazioniStandard(compito, incontro.anni);
  const info = infoPerSeduta(batteria, compito.codice, incontro.giorno);
  const seduta = nuovaSeduta(compito, {
    id: crypto.randomUUID(),
    versioneApp: CONFIG.versioneApp,
    codice: batteria.codice,
    sesso: partecipante?.sesso ?? '',
    anni: incontro.anni,
    mesi: incontro.mesi,
    collaudo: libera || CONFIG.fase !== 'studio',
    config,
    modificate,
    seme: crypto.getRandomValues(new Uint32Array(1))[0],
    creata: new Date().toISOString(),
    extra: libera
      ? { libera: true, batteria: info }
      : {
          gruppoPartecipante: partecipante.gruppo,
          covariate: { ...partecipante.covariate, ...incontro.diOggi },
          batteria: info,
        },
    dispositivo: await app.dispositivo(),
  });
  if (!libera && CONFIG.fase === 'studio') seduta.segnalazioni.push(...datiSedutaMancanti(incontro.diOggi));

  const aggiorna = () => {
    // «in corso» resta se si è tornati indietro prima di «Inizia»: non è successo nulla.
    if (seduta.esito === 'in corso') return;
    const stato = seduta.esito === 'conclusa' ? STATI.concluso : STATI.interrotto;
    batterie.salva(segna(batterie.leggi(batteria.id), compito.codice, stato));
    app.appenaFatta = { batteriaId: batteria.id, seduta };
  };
  const dopo = () => {
    aggiorna();
    app.vai('percorso', batteria.id);
  };
  if (!(await conduci(app, compito, seduta, 1500, dopo))) {
    aggiorna();
    app.vai('percorso', batteria.id);
  }
}
