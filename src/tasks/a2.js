import {
  CONSEGNA_A2,
  REGOLA_RISPOSTA_A2,
  REGOLE_A2,
  consegnaParteA2,
  esitiParteA2,
  partenzaA2,
} from '../domain/prove/a2.js';
import { PARTI_SPAN } from '../ui/stimoli.js';
import { TavolaCorsi } from '../ui/tavola-corsi.js';
import { numero, proveValide } from '../domain/origine.js';
import { PRATICA_A2, SEQUENZE_A2, rispostaAttesa, sequenzeUguali } from '../domain/corsi-tavola.js';
import { SedutaTerminata } from '../ui/interruzioni.js';
import { NOMI_PARTI_A2, conStopSpan, corretteDaTre, massimoParteSpan, partenzaSpan, prossimaProvaSpan, punteggiSpan } from '../domain/span.js';
import { differenza, mediana, quota } from '../domain/statistica.js';

export const compitoA2 = {
  id: `a2`,
  codice: `A2`,
  gruppo: `protocollo`,
  nome: `Corsi su tablet`,
  misura: `Mantenimento e manipolazione spaziale`,
  versione: `a2-0.6-provvisoria`,
  eta: [6, 17],
  risposta: `tempo`,
  consegna: CONSEGNA_A2,
  campi: (e) => [
    {
      id: `soa`,
      nome: `Un quadrato ogni (ms)`,
      valore: 1e3,
      origine: [`PDF`],
    },
    {
      id: `acceso`,
      nome: `Quadrato acceso (ms)`,
      valore: 500,
      origine: [`L`, `C`],
    },
    {
      id: `partenza`,
      nome: `Lunghezza di partenza (stesso ordine e al contrario)`,
      valore: partenzaA2(e),
      origine: [`PDF`],
    },
    {
      id: `massimo`,
      nome: `Lunghezza massima`,
      valore: 9,
      origine: [`D6`, `U`],
      nota: `9 come in A1 (diretto e riordino); per il materiale spaziale non c’è una fonte letta sull’assenza di interruzione`,
    },
    {
      id: `massimo_inverso`,
      nome: `Lunghezza massima al contrario`,
      valore: 8,
      origine: [`L`, `U`],
      nota: `8 come l’inverso in Wells e colleghi, 2018 (cifre); per il materiale spaziale non c’è una fonte letta`,
    },
    {
      id: `stop`,
      nome: `Interruzione dopo errori (1 sì, 0 no)`,
      valore: 0,
      origine: [`L`, `U`],
      nota: `tutte le lunghezze somministrate, come in Wells e colleghi, 2018 (cifre; per il materiale spaziale non c’è una fonte letta)`,
    },
    {
      id: `tolleranza`,
      nome: `Tolleranza attorno al quadrato (mm)`,
      valore: 10,
      origine: [`PDF`, `U`],
      nota: `dal bordo; vale il quadrato più vicino; i punti toccati sono salvati anche se non accettati. La distanza minima tra i bordi è 10 mm: nel punto più stretto ogni tocco è assegnato a uno dei due. Approvata dall’autore`,
    },
  ],
  parametri: [
    {
      nome: `Risultati`,
      valore: `per parte: span, totale con eventuale accredito, corrette da 3 in su, percentuale di posizioni corrette, mediana del primo tocco; conteggio di autocorrezioni e prove iniziate in anticipo`,
      origine: [`PDF`, `C`, `U`],
      nota: `approvati dall’autore; nessuna norma. Il PDF definisce K1 con lo span in una tabella e con i totali nella scheda e nelle analisi; R37 segue i totali, da 3 in su. Esempi: l’errore non fa ripetere né ferma il test`,
    },
    {
      nome: `Disturbi`,
      valore: `«Indietro» durante la presentazione o la risposta: prova annullata, salvata con il motivo, e stessa sequenza riproposta; interruzione automatica se l’app va in secondo piano o, a schermo calibrato, la tavola non ci sta più`,
      origine: [`U`, `C`],
      nota: `coerente con A1 (R19). La seconda visione può facilitare il ricordo; la ripetizione è segnata. Dopo «Fatto» non si può annullare; nessun limite di ripetizioni`,
    },
    {
      nome: `Quadrati`,
      valore: `9 da 30 mm in posizioni originali con ascisse diverse; stessa disposizione del Corsi adulti`,
      origine: [`PDF`, `C`, `U`],
      nota: `tavola approvata dall’autore vedendo la schermata su tablet simulato`,
    },
    {
      nome: `Sequenze`,
      valore: `liste fisse proprie, scelte vicino alla mediana di lunghezza del percorso e incroci; senza ripetizioni; nel riordinamento escluse quelle già ordinate`,
      origine: [`D6`, `PDF`, `C`, `U`],
      nota: `uguali per tutti invece che estratte a ogni prova; nessun quadrato ripetuto nella sequenza, regola più rigida del PDF (che esclude solo due volte di fila). Approvate dall’autore; equivalenza di difficoltà non verificata`,
    },
    {
      nome: `Tempi`,
      valore: `circa un quadrato al secondo (PDF); acceso 500 ms come in eCorsi`,
      origine: [`PDF`, `L`, `U`],
      nota: `Brunetti e colleghi, 2014: letto solo un riassunto, da leggere per intero prima di citarlo. «Circa un secondo ciascuno» è inteso come un quadrato nuovo ogni secondo; ritmo approvato dall’autore`,
    },
    {
      nome: `Regole`,
      valore: `2 sequenze per lunghezza, tutte le lunghezze fino a 9 senza interruzione; partenza 2 (6–8) o 3 (dai 9)`,
      origine: [`PDF`, `D6`, `U`],
    },
    {
      nome: `Partenza a 3 fallita`,
      valore: `si somministrano le due di lunghezza 2 e si chiude la condizione`,
      origine: [`D13`, `U`],
    },
    {
      nome: `Accredito`,
      valore: `2 punti se la partenza a 3 è superata (almeno una corretta)`,
      origine: [`D13`, `U`],
    },
    {
      nome: `Pratica`,
      valore: `2 sequenze per condizione, una sola volta, con riscontro: da 2 in diretto e inverso, da 3 nel riordinamento, dove la risposta corretta non coincide né con lo stesso ordine né con il contrario`,
      origine: [`PDF`, `C`, `U`],
      nota: `con 2 quadrati e sequenze ordinate escluse, la risposta coincide sempre con il contrario: gli esempi non controllavano la regola. Possibile maggiore difficoltà per i più piccoli, non verificata`,
    },
    {
      nome: `Tocchi durante le accensioni`,
      valore: `la prova resta valida; il programma la segnala da solo e dopo la risposta compare «Aspetta che i quadrati abbiano finito»; i tocchi anticipati non entrano nella risposta`,
      origine: [`U`, `C`],
      nota: `proposto da Claude e approvato dall’autore per coerenza con A1; non verificato in letteratura. Diverso da A1, dove le cifre dette in anticipo fanno parte della risposta. Conta ogni tocco sulla tavola dall’inizio della sequenza al via, anche fuori dai quadrati (quindi anche un appoggio involontario); i tocchi nell’attesa che precede la prima accensione sono contati a parte e non segnalano la prova`,
    },
    {
      nome: `Consegne`,
      valore: `iniziale: «${CONSEGNA_A2}» ${PARTI_SPAN.map((e) => `${e}: «${REGOLE_A2[e]}»`).join(` `)} dopo ogni regola: «${REGOLA_RISPOSTA_A2}» Scritte durante la prova: «Guarda», «Ora tocca a te»`,
      origine: [`C`, `U`],
      nota: `scritte da Claude e approvate dall’autore; le legge l’esaminatore, che fa provare «Ricomincio» negli esempi (non obbligato dal programma). Comprensione non verificata. Il Corsi adulti mantiene il Lei`,
    },
    {
      nome: `Nessuna scorciatoia`,
      valore: `nessuna sequenza si risolve con la regola opposta: nello stesso ordine ripetendo al contrario, al contrario ripetendo nello stesso ordine, nel riordinamento in nessuno dei due modi. Perciò il riordinamento parte da 3 a tutte le età, senza prove da 2, ritorno a 2 o accredito`,
      origine: [`U`],
      nota: `regola dell’autore, applicata al confronto con stesso ordine e contrario. Anche rispetto al riordino: nessuna risposta giusta di stesso ordine e al contrario è in quell’ordine, esempi compresi (R36). Di conseguenza con 2 elementi la risposta va sempre da destra a sinistra: regolarità che il bambino potrebbe notare. La regola cambia il protocollo (partenza da 2 a 6–8 anni). Con 2 elementi è impossibile rispettarla. Possibile effetto pavimento nei più piccoli, non verificato`,
    },
    {
      nome: `K1`,
      valore: `corrette da 3 in su nello stesso ordine − corrette da 3 in su nel riordinamento, senza accredito`,
      origine: [`U`, `C`],
      nota: `scelta dell’autore tra due alternative (R37), con criterio di massima uniformità; le prove da 2 restano in stesso ordine e al contrario per non perdere informazione nei più piccoli. La somministrazione resta diversa tra le parti. Con prestazioni fino a 2 la differenza può essere zero e poco informativa. Sostituisce la formula D1 sui totali`,
    },
    {
      nome: `Pulsante «Fatto» e segnale di via`,
      valore: `come nel Corsi adulti`,
      origine: [`C`],
    },
    {
      nome: `Autocorrezioni`,
      valore: `«Ricomincio» cancella tutta la risposta in corso, che il bambino rifà; vale quella confermata con «Fatto»; risposte annullate e istanti sono salvati`,
      origine: [`U`, `C`],
      nota: `l’autore ha chiesto coerenza con A1 e scelto «Ricomincio» tra due proposte; non verificato in letteratura né nel PDF; non identico ad A1, dove la correzione è verbale. Diverso dal Corsi adulti, che non permette correzioni`,
    },
  ],
  mancante: [`Norme: BVS-Corsi-2 (8–12 anni) non è trasferibile.`],
  async esegui(e) {
    let t = e.s.config,
      n = new TavolaCorsi(e.p.scala, !e.p.misureReali, numero(t, `tolleranza`), !0, {
        guarda: `Guarda`,
        via: `Ora tocca a te`,
      }),
      r = async (r, i, a, o) => {
        for (let s = !1; ; s = !0) {
          let c = await n.esegui(o, numero(t, `soa`), numero(t, `acceso`)),
            l = rispostaAttesa(r, o),
            u = !c.interrotta && sequenzeUguali(l, c.risposta);
          if (
            (e.s.prove.push({
              blocco: i ? `pratica-${r}` : r,
              pratica: i,
              annullata: !!c.interrotta,
              ripetizione: s,
              condizione: r,
              lunghezza: o.length,
              indice: a + 1,
              sequenza: o.join(`-`),
              attesa: l.join(`-`),
              risposta: c.risposta.join(`-`),
              corretta: u,
              primo_tocco_ms: c.tocchi.find((e) => e.blocco !== null)?.t ?? null,
              tocchi: c.tocchi
                .map(
                  (e) => `${e.blocco ?? `fuori`}@${Math.round(e.t)}(${e.xMm.toFixed(1)}/${e.yMm.toFixed(1)}/${e.tipo})`,
                )
                .join(` `),
              accensioni_ms: c.accensioni.map(Math.round).join(` `),
              tocchi_multipli: c.tocchiMultipli,
              tocchi_in_presentazione: c.tocchiDurantePresentazione,
              autocorrezione: c.annullate.length > 0,
              ricomincio_premuto: c.annullate.length,
              risposte_annullate: c.annullate.map((e) => `${e.blocchi.join(`-`)}@${Math.round(e.t)}`).join(` `),
              iniziata_durante_presentazione: c.tocchiAnticipati > 0,
              tocchi_anticipati: c.tocchiAnticipati,
              segnalazioni: c.segnalazioni.join(` | `),
              motivo: c.interrotta,
              ora: new Date().toISOString(),
            }),
            await e.salva(),
            !c.interrotta)
          )
            return (
              c.tocchiAnticipati > 0 &&
                (await n.chiedi(`Ricorda`, `Aspetta che i quadrati abbiano finito.`, [`Avanti`])),
              u
            );
          if (
            await n.chiedi(`Pausa · esaminatore`, `Motivo: ${c.interrotta}. La sequenza sarà ripetuta.`, [
              `Continua la prova`,
              `Esci e torna indietro`,
            ])
          )
            throw new SedutaTerminata();
        }
      };
    e.p.tavola = n;
    try {
      for (let i of PARTI_SPAN) {
        await n.chiedi(
          NOMI_PARTI_A2[i],
          `Leggi al bambino: ${consegnaParteA2(i)} Fagli provare «Ricomincio» negli esempi.`,
          [`Prova di esempio`],
        );
        for (let [e, t] of PRATICA_A2[i].entries()) {
          let a = await r(i, !0, e, t);
          await n.chiedi(a ? `Giusto` : `Non era così`, a ? `Bene.` : `Rileggi la regola: ${consegnaParteA2(i)}`, [
            `Avanti`,
          ]);
        }
        for (await n.chiedi(`Ora la prova`, `Da adesso non verrà detto se è giusto.`, [`Inizia`]); ;) {
          let n = partenzaSpan(i === `riordino`, numero(t, `partenza`)),
            a = prossimaProvaSpan(n.partenza, massimoParteSpan(t, i), esitiParteA2(e.s, i), n.minimo, conStopSpan(t));
          if (!a) break;
          await r(i, !1, a.indice, SEQUENZE_A2[i][String(a.lunghezza)][a.indice]);
        }
      }
    } finally {
      n.chiudi();
    }
  },
  esiti(e) {
    let t = numero(e.config, `partenza`),
      n = [],
      r = PARTI_SPAN.map((r) => {
        let i = esitiParteA2(e, r),
          a = proveValide(e).filter((e) => e.condizione === r),
          o = partenzaSpan(r === `riordino`, t);
        (!i.length || prossimaProvaSpan(o.partenza, massimoParteSpan(e.config, r), i, o.minimo, conStopSpan(e.config))) &&
          n.push(`condizione non completata: ${r}`);
        let s = 0,
          c = 0;
        for (let e of a) {
          let t = String(e.attesa).split(`-`),
            n = String(e.risposta).split(`-`);
          t.forEach((e, t) => {
            (c++, n[t] === e && s++);
          });
        }
        return {
          c: r,
          ...punteggiSpan(o.partenza, i, o.minimo),
          daTre: corretteDaTre(i),
          eseguite: i.length,
          seriale: quota(s, c),
          primo: mediana(a.filter((e) => e.primo_tocco_ms !== null).map((e) => Number(e.primo_tocco_ms))),
        };
      }),
      i = !n.length;
    esitiParteA2(e, `riordino`).some((e) => e.lunghezza < 3) &&
      n.push(`dati di una versione precedente: riordinamento con prove da 2, non confrontabile`);
    let a = proveValide(e).filter((e) => !!e.autocorrezione),
      o = proveValide(e).filter((e) => !!e.iniziata_durante_presentazione);
    return {
      avvisi: n,
      indici: [
        {
          nome: `costo del riordinamento (K1) dalle lunghezze 3: diretto − riordinamento, senza accredito`,
          valore: i ? differenza(r[0].daTre, r[2].daTre) : null,
          ruolo: `primario`,
        },
        ...r.map((e) => ({
          nome: `corrette da 3 in su ${e.c}`,
          valore: e.eseguite ? e.daTre : null,
          ruolo: `secondario`,
        })),
        ...r.flatMap((e) => [
          {
            nome: `span ${e.c}`,
            valore: e.eseguite ? e.span : null,
          },
          {
            nome: `totale ${e.c} (accredito ${e.accredito})`,
            valore: e.eseguite ? e.totale : null,
          },
          {
            nome: `accuratezza seriale ${e.c}`,
            valore: e.seriale,
            ruolo: `secondario`,
          },
          {
            nome: `mediana primo tocco ${e.c}`,
            valore: e.primo,
            unita: `ms`,
            ruolo: `secondario`,
          },
        ]),
        {
          nome: `prove valutate con autocorrezione`,
          valore: proveValide(e).length ? a.length : null,
          ruolo: `secondario`,
        },
        {
          nome: `di cui con risposta finale corretta`,
          valore: a.length ? a.filter((e) => !!e.corretta).length : null,
          ruolo: `secondario`,
        },
        {
          nome: `prove valutate con tocchi durante le accensioni`,
          valore: proveValide(e).length ? o.length : null,
          ruolo: `secondario`,
        },
        {
          nome: `di queste, corrette`,
          valore: o.length ? o.filter((e) => !!e.corretta).length : null,
          ruolo: `secondario`,
        },
      ],
    };
  },
};
