// Collega le schermate alla cronologia del browser: il tasto Indietro dell'app
// e quello del browser (o del tablet) fanno la stessa cosa.
import { decidiPasso } from '../domain/navigazione.js';

const INIZIO = { nome: 'inizio', argomenti: [] };

export function creaNavigazione({ mostra, occupato, indietroDuranteProva, finestra = window }) {
  const voci = [];
  let indice = -1;
  let attesa = null; // ritorno a una schermata precedente non ancora concluso

  const stato = () => ({ schermata: indice });
  const disegna = () => mostra(voci[indice].nome, voci[indice].argomenti);

  function vai(nome, ...argomenti) {
    const voce = { nome, argomenti };
    if (indice < 0) {
      voci[(indice = 0)] = voce;
      finestra.history.replaceState(stato(), '');
      return disegna();
    }
    const passo = decidiPasso(voci, indice, voce);
    if (passo.tipo === 'torna') {
      if (attesa) return Promise.resolve();
      voci[indice + passo.passi] = voce;
      return new Promise((fatto) => {
        attesa = fatto;
        finestra.history.go(passo.passi);
      });
    }
    if (passo.tipo === 'aggiungi') {
      voci.length = ++indice;
      voci.push(voce);
      finestra.history.pushState(stato(), '');
    } else voci[indice] = voce;
    return disegna();
  }

  function indietro() {
    if (indice > 0) finestra.history.back();
    else vai('inizio');
  }

  finestra.addEventListener('popstate', (evento) => {
    const arrivo = evento.state?.schermata;
    if (indice < 0 || !Number.isInteger(arrivo)) return;
    if (occupato()) {
      // Durante un test non si cambia schermata: si rimette la cronologia com'era.
      if (arrivo !== indice) {
        finestra.history.go(indice - arrivo);
        indietroDuranteProva();
      }
      return;
    }
    indice = arrivo;
    // Dopo un ricaricamento la pagina non ricorda le schermate vecchie: si va all'inizio.
    voci[indice] ??= INIZIO;
    const fatto = attesa;
    attesa = null;
    const risultato = disegna();
    fatto?.(risultato);
  });

  return { vai, indietro };
}
