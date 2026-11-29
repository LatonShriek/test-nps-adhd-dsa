import { describe, expect, it } from 'vitest';
import { creaNavigazione } from '../src/app/navigazione.js';

// Cronologia finta con lo stesso comportamento di quella del browser.
function browserFinto() {
  const voci = [null];
  let posizione = 0;
  let ascolta = () => {};
  const vaiA = (delta) =>
    queueMicrotask(() => {
      if (!voci.hasOwnProperty(posizione + delta)) return;
      posizione += delta;
      ascolta({ state: voci[posizione] });
    });
  return {
    history: {
      replaceState: (s) => (voci[posizione] = s),
      pushState: (s) => {
        voci.length = ++posizione;
        voci.push(s);
      },
      go: vaiA,
      back: () => vaiA(-1),
      forward: () => vaiA(1),
    },
    addEventListener: (_, f) => (ascolta = f),
  };
}
const aspetta = () => new Promise((r) => setTimeout(r, 0));

function prepara() {
  const finestra = browserFinto();
  const viste = [];
  const prova = { inCorso: false, pause: 0 };
  const nav = creaNavigazione({
    finestra,
    mostra: (nome, argomenti) => viste.push([nome, ...argomenti].join(' ')),
    occupato: () => prova.inCorso,
    indietroDuranteProva: () => prova.pause++,
  });
  const ora = () => viste.at(-1);
  const percorso = (...passi) => passi.forEach((p) => nav.vai(...p.split(' ')));
  const fai = async (azione) => {
    azione();
    await aspetta();
  };
  return { finestra, nav, viste, ora, percorso, fai, prova };
}

describe('tasto Indietro', () => {
  it('il tasto del browser e quello dell’app tornano alla schermata precedente', async () => {
    const t = prepara();
    t.percorso('inizio', 'elenco protocollo', 'compito a2', 'preparazione a2');
    await t.fai(() => t.finestra.history.back());
    expect(t.ora()).toBe('compito a2');
    await t.fai(() => t.nav.indietro());
    expect(t.ora()).toBe('elenco protocollo');
    await t.fai(() => t.finestra.history.forward());
    expect(t.ora()).toBe('compito a2');
  });

  it('da «nuovo partecipante» si torna alla preparazione, non all’inizio', async () => {
    const t = prepara();
    t.percorso('inizio', 'preparazione a2', 'partecipanti', 'partecipanti');
    await t.fai(() => t.nav.indietro());
    expect(t.ora()).toBe('preparazione a2');
  });

  it('un aggiornamento della stessa schermata non aggiunge passi', async () => {
    const t = prepara();
    t.percorso('inizio', 'inizio', 'dati', 'dati');
    await t.fai(() => t.nav.indietro());
    expect(t.ora()).toBe('inizio');
  });

  it('«Torna all’inizio» riavvolge la cronologia invece di allungarla', async () => {
    const t = prepara();
    t.percorso('inizio', 'elenco protocollo', 'compito a2');
    await t.fai(() => t.nav.vai('inizio'));
    await t.fai(() => t.finestra.history.forward());
    expect(t.ora()).toBe('elenco protocollo');
  });

  it('salvata una modifica, Indietro non riapre la modifica', async () => {
    const t = prepara();
    t.percorso('inizio', 'partecipanti', 'partecipanti P01');
    await t.fai(() => t.nav.vai('partecipanti'));
    await t.fai(() => t.nav.indietro());
    expect(t.ora()).toBe('inizio');
  });

  it('durante un test non cambia schermata e chiede la pausa', async () => {
    const t = prepara();
    t.percorso('inizio', 'preparazione a2');
    t.prova.inCorso = true;
    const prima = t.viste.length;
    await t.fai(() => t.finestra.history.back());
    await aspetta();
    expect(t.viste.length).toBe(prima);
    expect(t.prova.pause).toBe(1);
    t.prova.inCorso = false;
    await t.fai(() => t.nav.indietro());
    expect(t.ora()).toBe('inizio');
  });
});
