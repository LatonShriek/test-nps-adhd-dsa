import { Dr, Er, Or } from '../domain/memoria/materiale.js';
import { G, J, Jr, K, Kr, Qr, W, Wr, q, qr } from '../domain/memoria/comune.js';
import { ti } from './annuncio.js';
import { wr } from './materiale.js';
import { $r, Br, Gr, Vr, Yr, Zr, ei } from './comune.js';
import { V, Xn } from '../domain/memoria/liste.js';
import { eseguiProva, messaggioEsaminatore } from '../tasks/svolgimento.js';
import { differenza, mescola } from '../domain/statistica.js';

export const compitoF1A = {
  id: `r1a`,
  codice: `F1A`,
  gruppo: `ricerca`,
  nome: `Riconoscimento di elementi`,
  misura: `Mantenimento, focus, interferenza e riconoscimento finale`,
  versione: `r1a-0.1-provvisoria`,
  eta: [6, 110],
  risposta: `tempo`,
  consegna: `Per l’esaminatore: scegli il materiale. La regola compare prima degli esempi e va letta al bambino. Alla fine, per parole e figure, c’è un riconoscimento di ciò che è già comparso.`,
  campi: () => [Or(Kr), Er],
  parametri: [
    {
      nome: `Struttura`,
      valore: `2, 3, 4 elementi; per carico 1 prova di avvio non valutata e 16 valutate: 4 sull’ultimo, 4 su un elemento precedente, 4 «no» presi dalla prova precedente, 4 «no» non recenti`,
      origine: [`U`, `C`],
      nota: `scheda F1 approvata («Vai avanti, fai tutto»). La prova di avvio è un’aggiunta di Claude, necessaria per i «no» recenti`,
    },
    {
      nome: `Tempi`,
      valore: `un elemento ogni 2 s (visivi: 1 s acceso); domanda dopo 1 s; risposta senza limite`,
      origine: [`U`, `C`],
    },
    {
      nome: `Liste`,
      valore: `fisse, uguali per tutti; nelle riserve ampie gli elementi studiati non vengono dalla prova precedente. Con 9 posizioni le serie possono ripeterne, e «non recente» vuol dire assente dalla prova precedente e da quella in corso`,
      origine: [`C`, `U`],
    },
    {
      nome: `Riconoscimento finale`,
      valore: `parole e figure: elementi comparsi una sola volta (20) più 20 mai comparsi, dopo una pausa scelta dall’esaminatore; durata registrata`,
      origine: [`U`, `C`],
      nota: `non per le posizioni. Contenuto e durata dell’intervallo non standardizzati`,
    },
    {
      nome: `Versione breve`,
      valore: `1 prova per tipo e carico, 4 + 4 nel riconoscimento finale`,
      origine: [`C`],
      nota: `solo per provare l’app: nessun indice è interpretabile`,
    },
  ],
  mancante: [
    `Parole non controllate per frequenza, età di acquisizione e somiglianza di suono.`,
    `Figure non controllate per somiglianza e nominabilità.`,
    `Attendibilità, validità, norme.`,
  ],
  async esegui(e) {
    let t = e.s.config.materiale,
      n = Dr(e),
      r = qr(t),
      i = Jr(t, n),
      a = r.nuove.slice(0, n ? 4 : 20),
      o =
        t === `verbale`
          ? await wr(
              e.p,
              J.map((e) => ({
                testo: e,
                timbro: `prima`,
              })),
            )
          : null;
    (o && (e.s.extra.voce = o.descrizione), await ei(e, Qr[t]));
    let s = Xn(V(`f1a-pratica-${t}`), r.riserva, [2], 1, [], r.aperto).slice(1);
    for (let n of [s.find((e) => e.si), s.find((e) => !e.si)])
      await Gr(e, (await $r(e, t, o, n, `pratica`, !0)).corretta, Qr[t]);
    await ti(e);
    let c = 0;
    for (let n of i)
      (n.carico !== c &&
        (c && (await messaggioEsaminatore(e, `Pausa`, `Ora i gruppi diventano più lunghi.`)), (c = n.carico)),
        await $r(e, t, o, n, n.tipo === `avvio` ? `avvio` : `A`, n.tipo === `avvio`));
    if (!r.uniche.length) return;
    let l = Date.now();
    (await messaggioEsaminatore(
      e,
      `Pausa prima dell’ultima parte`,
      `Esaminatore: fai fare per qualche minuto un’attività diversa, che non richieda di ricordare. Poi continua. La durata viene registrata.`,
      `Continua`,
    ),
      (e.s.extra.intervallo_prima_del_riconoscimento_s = Math.round((Date.now() - l) / 1e3)));
    let u = new Set(i.flatMap((e) => e.studio)),
      d = r.uniche.filter((e) => u.has(e)),
      f = mescola(V(`f1d-${t}-${n}`), [
        ...d.map((e) => ({
          x: e,
          si: !0,
        })),
        ...a.slice(0, d.length).map((e) => ({
          x: e,
          si: !1,
        })),
      ]);
    await messaggioEsaminatore(
      e,
      `Ultima parte`,
      `Leggi al bambino: «${t === `verbale` ? `Ora sentirai altre parole. Tocca “Sì” se l’avevi già sentita in questa prova, “No” se è nuova.` : `Ora vedrai altre figure. Tocca “Sì” se l’avevi già vista in questa prova, “No” se è nuova.`}»`,
      `Inizia`,
    );
    for (let { x: n, si: r } of f)
      await eseguiProva(
        e,
        `D`,
        !1,
        {
          materiale: t,
          sonda: t === `verbale` ? J[n] : n,
          attesa: r ? `si` : `no`,
        },
        async () => {
          let t = o ? await Vr(e, o, [J[n]], `Già sentita?`) : await Br(e, Yr(n) + Zr(`Già vista?`));
          return {
            risposta: t.scelta,
            corretta: (t.scelta === `si`) === r,
            tr_ms: t.rt === null ? null : Math.round(t.rt),
            tocchi_precoci: t.precoci,
          };
        },
      );
  },
  esiti(e) {
    let t = W(e, (e) => e.blocco === `A`),
      n = W(e, (e) => e.blocco === `D`),
      r = (e) => t.filter((t) => t.tipo === e);
    return {
      avvisi: e.config.versione === `completa` ? [] : [`versione breve: indici non interpretabili`],
      indici: [
        ...[2, 3, 4].map((e) => ({
          nome: `risposte esatte con ${e} elementi (quota)`,
          valore: G(t.filter((t) => t.carico === e)),
          ruolo: `primario`,
        })),
        {
          nome: `focus: esatte sull’ultimo meno esatte sui precedenti`,
          valore: differenza(G(r(`ultimo`)), G(r(`precedente`))),
          ruolo: `esplorativo`,
        },
        {
          nome: `focus: tempo sui precedenti meno tempo sull’ultimo`,
          valore: q(differenza(Wr(r(`precedente`)), Wr(r(`ultimo`)))),
          unita: `ms`,
          ruolo: `esplorativo`,
        },
        {
          nome: `interferenza: falsi «sì» recenti meno non recenti`,
          valore: differenza(K(r(`recente`)), K(r(`non_recente`))),
          ruolo: `secondario`,
        },
        {
          nome: `interferenza: tempo sui «no» recenti meno non recenti`,
          valore: q(differenza(Wr(r(`recente`)), Wr(r(`non_recente`)))),
          unita: `ms`,
          ruolo: `esplorativo`,
        },
        {
          nome: `riconoscimento finale: «sì» sui già comparsi meno falsi «sì» sui nuovi`,
          valore: differenza(K(n.filter((e) => e.attesa === `si`)), K(n.filter((e) => e.attesa === `no`))),
          ruolo: `secondario`,
        },
      ],
    };
  },
};
