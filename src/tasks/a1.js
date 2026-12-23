import {
  NOMI_PARTI_A1,
  PARTI_A1,
  REGOLE_A1,
  dataUrlInBuffer,
  esitiParteA1,
  riepilogoA1,
  rispostaAttesaCifre,
} from '../domain/prove/a1.js';
import { numero, proveValide } from '../domain/origine.js';
import { eseguiProva, messaggioEsaminatore } from './svolgimento.js';
import { STIMOLI } from '../ui/stimoli.js';
import { ProvaInterrotta } from '../ui/interruzioni.js';
import { PRATICA_A1, SEQUENZE_A1 } from '../domain/prove/a1-sequenze.js';
import { conStopSpan, massimoParteSpan, partenzaSpan, prossimaProvaSpan } from '../domain/span.js';
import { differenza } from '../domain/statistica.js';

// Le registrazioni 1.wav … 9.wav (o .mp3) vanno in src/assets/audio/cifre/ e vengono incluse nella build.
const FILE_CIFRE = import.meta.glob('../assets/audio/cifre/*.{wav,mp3}', {
  eager: true,
  query: '?inline',
  import: 'default',
});
export const REGISTRAZIONI_CIFRE = Object.fromEntries(
  Object.entries(FILE_CIFRE)
    .map(([nome, dati]) => [Number(/([1-9])\.(wav|mp3)$/.exec(nome)?.[1]), dati])
    .filter(([cifra]) => cifra),
);

export const cifreMancanti = () => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((e) => !REGISTRAZIONI_CIFRE[e]);

export async function improntaVoce() {
  let e = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((e) => REGISTRAZIONI_CIFRE[e] ?? ``).join(`|`),
    t = await crypto.subtle.digest(`SHA-256`, new TextEncoder().encode(e));
  return [...new Uint8Array(t)]
    .slice(0, 6)
    .map((e) => e.toString(16).padStart(2, `0`))
    .join(``);
}

export const compitoA1 = {
  id: `a1`,
  codice: `A1`,
  gruppo: `protocollo`,
  nome: `Span di cifre`,
  misura: `Mantenimento e manipolazione di materiale verbale`,
  versione: `a1-span-0.6-provvisoria`,
  eta: [6, 17],
  risposta: `tempo`,
  consegna: `Per l’esaminatore: tieni tu il tablet. La regola di ogni parte compare prima di iniziarla e va letta al bambino. Dopo ogni sequenza il bambino risponde a voce e tu digiti ciò che dice.`,
  campi: (e) => [
    {
      id: `soa`,
      nome: `Una cifra ogni (ms)`,
      valore: 1e3,
      origine: [`PDF`, `U`],
    },
    {
      id: `partenza`,
      nome: `Lunghezza di partenza (diretto e inverso)`,
      valore: e <= 8 ? 2 : 3,
      origine: [`PDF`, `U`],
    },
    {
      id: `massimo`,
      nome: `Lunghezza massima`,
      valore: 9,
      origine: [`L`, `U`],
      nota: `9 come la lunghezza più alta del diretto in Wells e colleghi, 2018; vale anche per il crescente (per cui Wells non ha dati: da verificare nel pilota)`,
    },
    {
      id: `massimo_inverso`,
      nome: `Lunghezza massima all’indietro`,
      valore: 8,
      origine: [`L`, `U`],
      nota: `8 come la lunghezza più alta dell’inverso in Wells e colleghi, 2018`,
    },
    {
      id: `stop`,
      nome: `Interruzione dopo errori (1 sì, 0 no)`,
      valore: 0,
      origine: [`L`, `U`],
      nota: `tutte le lunghezze vengono somministrate, come in Wells e colleghi, 2018 (34 bambini ADHD di 8–13 anni: validità di costrutto migliore con tutte le prove e conteggio per posizione)`,
    },
  ],
  parametri: [
    {
      nome: `Strumento`,
      valore: `span di cifre costruito per il progetto: sequenze, consegne, voce e regole proprie. Nessun materiale, norma o punteggio ponderato WISC-V`,
      origine: [`U`],
      nota: `originalità non verificata sul piano legale`,
    },
    {
      nome: `Sequenze`,
      valore: `liste fisse generate con seme 20261127; cifre 1–9 senza ripetizioni nella sequenza; mai due cifre consecutive nei numeri una accanto all’altra; nessuna sequenza usata due volte; nel crescente escluse quelle già in ordine`,
      origine: [`C`, `U`, `D6`],
      nota: `divieto di cifre consecutive vicine: proposto da Claude in costruzione e confermato dall’autore; non ricavato dal PDF né verificato in letteratura`,
    },
    {
      nome: `Voce`,
      valore: `PROVVISORIA, solo per il collaudo: sintesi vocale (Kokoro, voce if_sara) salvata in file, uguale per tutti. Da sostituire con la registrazione definitiva`,
      origine: [`U`, `C`],
      nota: `chiesta dall’autore il 29/11. Controllata solo con un riconoscitore automatico, non ascoltata da una persona`,
    },
    {
      nome: `Ritmo`,
      valore: `inizi delle cifre distanti 1000 ms, programmati sull’orologio audio`,
      origine: [`PDF`, `U`],
    },
    {
      nome: `Ascolto`,
      valore: `una sola volta; se c’è un disturbo la prova è annullata, registrata e riproposta con la stessa sequenza`,
      origine: [`U`],
    },
    {
      nome: `Ordine delle parti`,
      valore: `diretto, inverso, crescente`,
      origine: [`PDF`, `U`],
    },
    {
      nome: `Regole`,
      valore: `2 sequenze per lunghezza, tutte le lunghezze fino a 9 senza interruzione; partenza 2 (6–8) o 3 (dai 9)`,
      origine: [`U`, `D6`],
      nota: `stessa struttura di A2`,
    },
    {
      nome: `Partenza a 3`,
      valore: `se fallita, si fanno le due da 2 e la parte finisce; se superata, 2 punti di accredito`,
      origine: [`D13`, `U`],
    },
    {
      nome: `Pratica`,
      valore: `2 esempi prima di ogni parte, con riscontro: da due cifre in diretto e inverso, da tre nel crescente, dove la risposta corretta non coincide né con lo stesso ordine né con il contrario`,
      origine: [`U`],
      nota: `con 2 cifre e sequenze ordinate escluse, la risposta coincide sempre con il contrario: gli esempi non controllavano la regola. Possibile maggiore difficoltà per i più piccoli, non verificata`,
    },
    {
      nome: `Risposta`,
      valore: `il bambino risponde a voce; l’esaminatore digita le cifre. Durante l’ascolto e la digitazione lo schermo mostra all’esaminatore la sequenza presentata (il bambino non guarda); la risposta attesa e l’esito non compaiono durante le prove valutate`,
      origine: [`U`, `C`],
    },
    {
      nome: `Autocorrezioni`,
      valore: `vale l’ultima risposta completa, data prima che l’esaminatore prema «Conferma»; il tasto «Si è corretto» registra che il bambino si è corretto`,
      origine: [`U`, `C`],
      nota: `scelta di progetto proposta da Claude e approvata dall’autore; non verificata in letteratura. Se c’è autocorrezione, le correzioni di digitazione possono includere le cifre cancellate per riscrivere la risposta`,
    },
    {
      nome: `Risposte iniziate durante l’ascolto`,
      valore: `la prova resta valida e si valuta; il tasto «Ha iniziato prima» la registra; poi compare il promemoria «Aspetta che i numeri siano finiti»`,
      origine: [`U`, `C`],
      nota: `scelta di progetto proposta da Claude e approvata dall’autore; non verificata in letteratura. Parlare in anticipo può aiutare a ricordare o coprire una cifra: il segnale permette di rifare le analisi senza queste prove`,
    },
    {
      nome: `Consegne`,
      valore: PARTI_A1.map((e) => `${e}: «${REGOLE_A1[e]}»`).join(` `),
      origine: [`C`, `U`],
      nota: `scritte da Claude e approvate dall’autore; stesse frasi dai 6 ai 17 anni, comprensione non verificata. Dopo un esempio sbagliato l’esaminatore rilegge la stessa frase`,
    },
    {
      nome: `Tasti dell’esaminatore`,
      valore: `cifre 1–9; Conferma; Cancella ultima; Nessuna risposta (la prova conta come sbagliata); Disturbo: riproponi; Si è corretto; Ha iniziato prima`,
      origine: [`C`, `U`],
      nota: `proposti da Claude e approvati dall’autore; usabilità non provata`,
    },
    {
      nome: `Punteggi`,
      valore: `per parte: span, totale con accredito, quota di cifre al posto giusto`,
      origine: [`PDF`, `U`],
    },
    {
      nome: `Nessuna scorciatoia`,
      valore: `nessuna sequenza si risolve con la regola opposta; perciò il crescente parte da 3 a tutte le età, senza prove da 2, ritorno a 2 o accredito`,
      origine: [`U`],
      nota: `regola dell’autore, applicata al confronto con stesso ordine e contrario. Anche rispetto al riordino: nessuna risposta giusta di stesso ordine e al contrario è in quell’ordine, esempi compresi (R36). Di conseguenza con 2 elementi la risposta va sempre in senso decrescente: regolarità che il bambino potrebbe notare. La regola modifica R17 per il crescente. Con 2 cifre è impossibile rispettarla. Possibile effetto pavimento nei più piccoli, non verificato`,
    },
    {
      nome: `Costo di manipolazione`,
      valore: `corrette da 3 in su nel diretto − corrette da 3 in su nel crescente, senza accredito`,
      origine: [`U`, `C`],
      nota: `scelta dell’autore tra due alternative (R37), con criterio di massima uniformità; le prove da 2 restano in stesso ordine e al contrario per non perdere informazione nei più piccoli. La somministrazione resta diversa tra le parti. Con prestazioni fino a 2 la differenza può essere zero e poco informativa. Sostituisce R20; diverso dal PDF, che usa punteggi ponderati; non tiene conto dell’età`,
    },
  ],
  mancante: [
    `Registrazioni delle nove cifre.`,
    `Equivalenza di difficoltà e di ascolto tra le sequenze; volume e dispositivo audio da fissare.`,
    `Verifica dell’udito prima del test.`,
    `Affidabilità, validità e norme.`,
  ],
  async esegui(e) {
    let { s: t, p: n } = e,
      r = t.config;
    if (cifreMancanti().length) throw Error(`mancano le registrazioni delle cifre: ${cifreMancanti().join(`, `)}`);
    let i = await n.preparaAudio(),
      a = new Map();
    for (let e = 1; e <= 9; e++) a.set(e, await i.decodeAudioData(dataUrlInBuffer(REGISTRAZIONI_CIFRE[e])));
    t.extra.impronta_voce = await improntaVoce();
    let o = [...a].filter(([, e]) => e.duration * 1e3 >= numero(r, `soa`)).map(([e]) => e);
    o.length && t.segnalazioni.push(`registrazioni più lunghe dell’intervallo tra le cifre: ${o.join(`, `)}`);
    let s = async (t, i, o, s) => {
      let c = rispostaAttesaCifre(t, s).join(``),
        l = await eseguiProva(
          e,
          i ? `pratica-${t}` : t,
          i,
          {
            condizione: t,
            lunghezza: s.length,
            indice: o + 1,
            sequenza: s.join(``),
            attesa: c,
          },
          async () => {
            (await messaggioEsaminatore(
              e,
              i ? `Esempio` : NOMI_PARTI_A1[t],
              `Esaminatore: quando il bambino è pronto, fai ascoltare.`,
              `Fai ascoltare`,
            ),
              await n.disegna(
                STIMOLI.testo(100, 40, s.join(` `), 22) +
                  STIMOLI.testo(100, 66, `Solo per l’esaminatore: il bambino ascolta e non guarda`, 5.5, `#9aa5b1`),
              ),
              await n.suonaSerie(
                s.map((e) => a.get(e)),
                numero(r, `soa`),
              ),
              await n.disegna(``));
            let o = await n.tastierino(`Esaminatore: digita ciò che dice`, s.join(` `));
            if (o.azione === `disturbo`) throw new ProvaInterrotta(`disturbo durante l’ascolto`);
            return {
              risposta: o.cifre,
              nessuna_risposta: o.azione === `nessuna`,
              corretta: o.cifre === c,
              correzioni_di_digitazione: o.cancellazioni,
              autocorrezione: o.autocorrezione,
              iniziata_durante_ascolto: o.anticipo,
            };
          },
        );
      return (
        l.iniziata_durante_ascolto &&
          (await messaggioEsaminatore(e, `Ricorda al bambino`, `Leggi: «Aspetta che i numeri siano finiti».`)),
        l
      );
    };
    for (let n of PARTI_A1) {
      await messaggioEsaminatore(e, NOMI_PARTI_A1[n], `Leggi al bambino: «${REGOLE_A1[n]}»`, `Vai agli esempi`);
      for (let [t, r] of PRATICA_A1[n].entries()) {
        let i = await s(n, !0, t, r);
        await messaggioEsaminatore(
          e,
          i.corretta ? `Giusto` : `Non era così`,
          i.corretta ? `Bene.` : `Rileggi la regola: «${REGOLE_A1[n]}»`,
        );
      }
      for (await messaggioEsaminatore(e, `Ora la prova`, `Da adesso non dire se la risposta è giusta.`, `Inizia`); ;) {
        let e = partenzaSpan(n === `crescente`, numero(r, `partenza`)),
          i = prossimaProvaSpan(e.partenza, massimoParteSpan(r, n), esitiParteA1(t, n), e.minimo, conStopSpan(r));
        if (!i) break;
        await s(n, !1, i.indice, SEQUENZE_A1[n][String(i.lunghezza)][i.indice]);
      }
    }
  },
  esiti(e) {
    if (!(`partenza` in e.config))
      return {
        indici: [],
        avvisi: [`scheda di soli punteggi della versione 0.2, non confrontabile`],
      };
    let t = riepilogoA1(e),
      n = t.filter((e) => !e.completa).map((e) => `parte non completata: ${e.parte}`),
      r = e.prove.filter((e) => e.annullata && e.motivo === `disturbo durante l’ascolto`).length;
    r && n.push(`sequenze riascoltate dopo un disturbo: ${r}`);
    let i = proveValide(e).filter((e) => !!e.autocorrezione),
      a = proveValide(e).filter((e) => !!e.iniziata_durante_ascolto);
    return {
      avvisi: n,
      indici: [
        {
          nome: `costo di manipolazione dalle lunghezze 3: diretto − crescente, senza accredito`,
          valore: t[0].completa && t[2].completa ? differenza(t[0].daTre, t[2].daTre) : null,
          ruolo: `primario`,
        },
        ...t.map((e) => ({
          nome: `corrette da 3 in su ${e.parte}`,
          valore: e.eseguite ? e.daTre : null,
          ruolo: `secondario`,
        })),
        ...t.flatMap((e) => [
          {
            nome: `span ${e.parte}`,
            valore: e.eseguite ? e.span : null,
          },
          {
            nome: `totale ${e.parte} (accredito ${e.accredito})`,
            valore: e.eseguite ? e.totale : null,
          },
          {
            nome: `cifre al posto giusto ${e.parte} (quota)`,
            valore: e.seriale,
            ruolo: `secondario`,
          },
        ]),
        {
          nome: `prove valutate con autocorrezione`,
          valore: proveValide(e).length ? i.length : null,
          ruolo: `secondario`,
        },
        {
          nome: `di cui con risposta finale corretta`,
          valore: i.length ? i.filter((e) => !!e.corretta).length : null,
          ruolo: `secondario`,
        },
        {
          nome: `prove valutate con risposta iniziata durante l’ascolto`,
          valore: proveValide(e).length ? a.length : null,
          ruolo: `secondario`,
        },
        {
          nome: `di queste, corrette`,
          valore: a.length ? a.filter((e) => !!e.corretta).length : null,
          ruolo: `secondario`,
        },
      ],
    };
  },
};
