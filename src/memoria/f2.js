import { Dr, Er, Or, U } from '../domain/memoria/materiale.js';
import { _i, gi } from '../domain/memoria/f1c.js';
import { bi, vi, xi, yi } from '../domain/memoria/f2.js';
import { Fr, wr } from './materiale.js';
import { TavolaCorsi } from '../ui/tavola-corsi.js';
import { eseguiProva, messaggioEsaminatore } from '../tasks/svolgimento.js';
import { $n } from '../domain/memoria/liste.js';
import { ProvaInterrotta, SedutaTerminata } from '../ui/interruzioni.js';
import { STIMOLI } from '../ui/stimoli.js';
import { prossimaProvaSpan, punteggiSpan } from '../domain/span.js';
import { differenza, mediana } from '../domain/statistica.js';
import { W } from '../domain/memoria/comune.js';
import { Ci } from '../domain/memoria/f3.js';

export const compitoF2 = {
  id: `r2`,
  codice: `F2`,
  gruppo: `ricerca`,
  nome: `Rievocazione in sequenza`,
  misura: `Mantenimento in sequenza, riorganizzazione, ripasso verbale`,
  versione: `r2-0.1-provvisoria`,
  eta: [6, 110],
  risposta: `tempo`,
  consegna: `Per l’esaminatore: scegli il materiale. Nel verbale il bambino risponde a voce e tu digiti. Nel visuospaziale tocca il bambino.`,
  campi: () => [Or([`verbale`, `visuospaziale`]), Er],
  parametri: [
    {
      nome: `Condizioni`,
      valore: `diretto; elemento segnato; solo verbale: diretto con soppressione articolatoria`,
      origine: [`U`, `C`],
      nota: `mappa approvata; i parametri di F2 sono scelte di Claude da rivedere dopo la prova. Ordine fisso: da controbilanciare nello studio`,
    },
    {
      nome: `Elemento segnato`,
      valore: `mai il primo né l’ultimo, posizioni a rotazione; da riportare per ultimo. Spaziale: rosso con bordo bianco; verbale: seconda voce`,
      origine: [`U`, `C`],
      nota: `a lunghezza 3 equivale a scambiare gli ultimi due`,
    },
    {
      nome: `Regole`,
      valore: `lunghezze da 3 a 8 (breve: fino a 4), 2 sequenze per lunghezza, stop con due errori alla stessa lunghezza`,
      origine: [`C`],
    },
    {
      nome: `Ritmo`,
      valore: `un elemento al secondo; quadrati accesi 500 ms, tavola e risposta come in A2`,
      origine: [`C`],
    },
    {
      nome: `Soppressione`,
      valore: `durante l’ascolto; l’esaminatore indica se il bambino ha continuato`,
      origine: [`C`],
      nota: `il programma non può verificarla; ritmo della sillaba non controllato`,
    },
  ],
  mancante: [`Equivalenza tra le liste delle condizioni.`, `Attendibilità, validità, norme.`],
  async esegui(e) {
    let t = e.s.config.materiale,
      n = _i(Dr(e)),
      r = vi(t),
      i =
        t === `verbale`
          ? await wr(
              e.p,
              U.slice(1).flatMap((e) => [
                {
                  testo: e,
                  timbro: `prima`,
                },
                {
                  testo: e,
                  timbro: `seconda`,
                },
              ]),
            )
          : null;
    i && (e.s.extra.voce = i.descrizione);
    let a =
        t === `visuospaziale`
          ? new TavolaCorsi(e.p.scala, !e.p.misureReali, 10, !0, {
              guarda: `Guarda`,
              via: `Ora tocca a te`,
            })
          : null,
      o = (t, n, r = `Avanti`) => (a ? a.chiedi(t, n, [r]) : messaggioEsaminatore(e, t, n, r)),
      s = a
        ? async (n, r, i, o) => {
            let s = $n(o).join(`-`);
            for (let c = !1; ; c = !0) {
              let l = await a.esegui(o.elementi, 1e3, 500, o.segnato),
                u = !l.interrotta && l.risposta.join(`-`) === s;
              if (
                (e.s.prove.push({
                  blocco: r ? `pratica-${n}` : n,
                  pratica: r,
                  annullata: !!l.interrotta,
                  ripetizione: c,
                  materiale: t,
                  condizione: n,
                  lunghezza: o.elementi.length,
                  indice: i + 1,
                  sequenza: o.elementi.join(`-`),
                  segnato: o.segnato === null ? null : o.segnato + 1,
                  attesa: s,
                  risposta: l.risposta.join(`-`),
                  corretta: u,
                  primo_tocco_ms: l.tocchi.find((e) => e.blocco !== null)?.t ?? null,
                  ricomincio_premuto: l.annullate.length,
                  tocchi_anticipati: l.tocchiAnticipati,
                  segnalazioni: l.segnalazioni.join(` | `),
                  motivo: l.interrotta,
                  ora: new Date().toISOString(),
                }),
                await e.salva(),
                !l.interrotta)
              )
                return {
                  corretta: u,
                };
              if (
                await a.chiedi(`Pausa · esaminatore`, `Motivo: ${l.interrotta}. La sequenza sarà ripetuta.`, [
                  `Riprendi`,
                  `Termina la seduta`,
                ])
              )
                throw new SedutaTerminata();
            }
          }
        : async (n, r, a, o) => {
            let s = $n(o).join(``);
            return eseguiProva(
              e,
              r ? `pratica-${n}` : n,
              r,
              {
                materiale: t,
                condizione: n,
                lunghezza: o.elementi.length,
                indice: a + 1,
                sequenza: o.elementi.join(``),
                segnato: o.segnato === null ? null : o.segnato + 1,
                attesa: s,
              },
              async () => {
                (await messaggioEsaminatore(
                  e,
                  yi[n],
                  n === `soppressione`
                    ? `Fai iniziare «la, la, la», poi fai ascoltare.`
                    : `Quando il bambino è pronto, fai ascoltare.`,
                  `Fai ascoltare`,
                ),
                  await e.p.disegna(Fr()),
                  await e.p.pausa(500));
                let t = [];
                for (let [n, r] of o.elementi.entries()) {
                  let a = performance.now();
                  (t.push(Math.round((await i.di(U[r], n === o.segnato ? `seconda` : `prima`)).inizio)),
                    n < o.elementi.length - 1 && (await e.p.pausa(Math.max(100, 1e3 - (performance.now() - a)))));
                }
                await e.p.disegna(STIMOLI.testo(100, 45, `Ora tocca a te`, 10));
                let r = await e.p.tastierino(`Esaminatore: digita ciò che dice`);
                if (r.azione === `disturbo`) throw new ProvaInterrotta(`disturbo durante l’ascolto`);
                let a = {};
                return (
                  n === `soppressione` &&
                    (a.soppressione_continua =
                      (await e.p.chiedi(`Esaminatore`, `Ha ripetuto «la, la, la» per tutto l’ascolto?`, [
                        `Sì`,
                        `No`,
                      ])) === 0),
                  {
                    ...a,
                    risposta: r.cifre,
                    corretta: r.cifre === s,
                    inizi_ms: t.join(` `),
                    autocorrezione: r.autocorrezione,
                    iniziata_durante_ascolto: r.anticipo,
                  }
                );
              },
            );
          };
    try {
      for (let i of gi(t)) {
        await o(yi[i], `Leggi al bambino: «${bi[t][i]}»`, `Vai agli esempi`);
        for (let [e, n] of r[i].pratica.entries()) {
          let r = await s(i, !0, e, n);
          await o(r.corretta ? `Giusto` : `Non era così`, r.corretta ? `Bene.` : `Rileggi la regola: «${bi[t][i]}»`);
        }
        for (await o(`Ora la prova`, `Da adesso non dire se la risposta è giusta.`, `Inizia`); ;) {
          let t = prossimaProvaSpan(3, n, xi(e.s, i), 3);
          if (!t) break;
          await s(i, !1, t.indice, r[i].prove[t.lunghezza][t.indice]);
        }
      }
    } finally {
      a?.chiudi();
    }
  },
  esiti(e) {
    let t = e.config.materiale,
      n = Number(e.config.versione === `completa` ? 8 : 4),
      r = gi(t).map((t) => {
        let r = xi(e, t);
        return {
          c: t,
          corrette: r.filter((e) => e.corretta).length,
          span: punteggiSpan(3, r, 3).span,
          completa: r.length > 0 && !prossimaProvaSpan(3, n, r, 3),
        };
      }),
      i = (e) => r.find((t) => t.c === e),
      a = (e) =>
        i(e) && i(e).completa && i(`diretto`).completa ? differenza(i(`diretto`).corrette, i(e).corrette) : null,
      o = r.filter((e) => !e.completa).map((e) => `condizione non completata: ${e.c}`);
    e.config.versione !== `completa` && o.push(`versione breve: indici non interpretabili`);
    let s = W(e, (e) => e.condizione === `soppressione` && e.soppressione_continua === !1).length;
    return (
      s && o.push(`prove con soppressione interrotta dal bambino: ${s}`),
      {
        avvisi: o,
        indici: [
          {
            nome: `riorganizzazione: corrette nel diretto meno corrette con elemento segnato`,
            valore: a(`segnato`),
            ruolo: `primario`,
          },
          ...(t === `verbale`
            ? [
                {
                  nome: `ripasso: corrette nel diretto meno corrette con soppressione`,
                  valore: a(`soppressione`),
                  ruolo: `secondario`,
                },
              ]
            : []),
          ...r.flatMap((t) => [
            {
              nome: `sequenze corrette, ${t.c}`,
              valore: t.corrette,
              ruolo: `secondario`,
            },
            {
              nome: `span, ${t.c}`,
              valore: t.span,
            },
            {
              nome: `quota di posizioni giuste, ${t.c}`,
              valore: Ci(W(e, (e) => e.condizione === t.c)),
              ruolo: `esplorativo`,
            },
          ]),
          {
            nome: `mediana del primo tocco (solo spaziale)`,
            valore: mediana(
              W(e)
                .filter((e) => typeof e.primo_tocco_ms == `number`)
                .map((e) => Number(e.primo_tocco_ms)),
            ),
            unita: `ms`,
            ruolo: `esplorativo`,
          },
        ],
      }
    );
  },
};
