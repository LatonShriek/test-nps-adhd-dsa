// Controllo dei dati inseriti prima di una prova, senza schermate.
import { codiceValido } from './partecipante.js';

export function controllaEta(anni, mesi, [min, max]) {
  const errori = [];
  if (!Number.isInteger(anni) || anni < min || anni > max) errori.push(`Età prevista: ${min}–${max} anni.`);
  if (!Number.isInteger(mesi) || mesi < 0 || mesi > 11) errori.push('Mesi: 0–11.');
  return errori;
}

const numeroValido = (t) => t !== '' && Number.isFinite(Number(t.replace(',', '.'))) && Number(t.replace(',', '.')) >= 0;
const elencoValido = (t) => /^\d+(\s*[, ]\s*\d+)*$/.test(t);

// campi: definizioni del compito; testi: ciò che c'è scritto nei moduli, nello stesso ordine.
export function leggiImpostazioni(campi, testi) {
  const config = {};
  const modificate = [];
  const errori = [];
  campi.forEach((c, i) => {
    const testo = String(testi[i]).trim();
    if (c.opzioni) {
      config[c.id] = testo;
      if (testo !== String(c.valore) && c.id !== 'materiale') modificate.push(c.id);
      return;
    }
    const eTesto = typeof c.valore === 'string';
    if (!(eTesto ? elencoValido(testo) : numeroValido(testo))) errori.push(`Valore non valido: ${c.nome}.`);
    config[c.id] = eTesto ? testo : Number(testo.replace(',', '.'));
    if (String(config[c.id]) !== String(c.valore)) modificate.push(c.id);
  });
  return { config, modificate, errori };
}

export function nuovaSeduta(compito, dati) {
  if (!codiceValido(dati.codice)) throw new Error('codice non valido');
  return {
    id: dati.id,
    test: compito.id,
    codiceTest: compito.codice,
    gruppo: compito.gruppo,
    versioneCompito: compito.versione,
    versioneApp: dati.versioneApp,
    codice: dati.codice,
    etaAnni: dati.anni,
    etaMesi: dati.mesi,
    sesso: dati.sesso,
    dimostrazione: dati.collaudo,
    modoRisposta: dati.modoRisposta ?? 'tocco',
    config: dati.config,
    configModificata: dati.modificate,
    seme: dati.seme,
    creata: dati.creata,
    esito: 'in corso',
    prove: [],
    extra: dati.extra ?? {},
    segnalazioni: [],
    note: '',
    attenzione: '',
    motivazione: '',
    dispositivo: dati.dispositivo,
  };
}
