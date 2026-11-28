import { Ai, Di, Ei, Mi, Oi, Ti, ki, wi } from '../domain/memoria/f3.js';
import { Gr, Hr, Ur, zr } from './comune.js';
import { Dr, Er, Or, U, dr, fr } from '../domain/memoria/materiale.js';
import { Fr, Nr, Pr, gr, wr } from './materiale.js';
import { eseguiProva, messaggioEsaminatore } from '../tasks/svolgimento.js';
import { nr } from '../domain/memoria/costruzione.js';
import { V } from '../domain/memoria/liste.js';
import { prossimaProvaSpan, punteggiSpan } from '../domain/span.js';
import { W, q } from '../domain/memoria/comune.js';
import { mediana, quota } from '../domain/statistica.js';

export async function ji(e, t, n, r, i) {
  let [a, o] = Oi[t],
    s = e.p.tasti(zr(a, o)),
    c = (r.si ? dr : fr)[r.parola],
    l = await e.p.disegna(n ? Pr(`È un animale?`, 40, 9) : gr(r.forme[0], 60, 40, 20) + gr(r.forme[1], 140, 40, 20)),
    [, u] = await Promise.all([n ? n.di(c) : Promise.resolve(null), s.raccogli(l, i)]);
  return (
    await e.p.disegna(``),
    await e.p.pausa(Math.max(0, i - (performance.now() - l))),
    s.togli(),
    {
      corretto: u.scelta !== null && (u.scelta === `si`) === r.si,
      mancato: u.scelta === null,
      rt: u.rt === null ? null : Math.round(u.rt),
    }
  );
}

export const compitoF3 = {
  id: `r3`,
  codice: `F3`,
  gruppo: `ricerca`,
  nome: `Complex span a ritmo imposto`,
  misura: `Riattivazione con l’attenzione e condivisione delle risorse`,
  versione: `r3-0.1-provvisoria`,
  eta: [6, 110],
  risposta: `tempo`,
  consegna: `Per l’esaminatore: scegli il materiale. Il bambino tocca il tablet. Prima si prova il giudizio da solo, poi con il ricordo.`,
  campi: () => [Or([`verbale`, `visuospaziale`]), Er],
  parametri: [
    {
      nome: `Carico cognitivo`,
      valore: `dopo ogni elemento una finestra fissa di 6 s con 2 giudizi (basso, 3 s l’uno) o 3 giudizi (alto, 2 s l’uno)`,
      origine: [`U`, `C`],
      nota: `principio dalla mappa (TBRS: stessa durata, più o meno tempo occupato); tutti i numeri sono scelte di Claude. Il numero di giudizi cambia insieme al carico: l’interferenza non è controllata`,
    },
    {
      nome: `Giudizi`,
      valore: `verbale: «È un animale?» (20 animali, 20 oggetti); spaziale: due figure uguali o diverse; metà «sì»`,
      origine: [`U`],
      nota: `difficoltà dei due giudizi non equivalente`,
    },
    {
      nome: `Elementi da ricordare`,
      valore: `verbale: cifre diverse tra loro; spaziale: quadrati diversi tra loro`,
      origine: [`C`],
    },
    {
      nome: `Giudizio da solo`,
      valore: `prima delle prove: 12 giudizi a ciascun ritmo (breve: 4)`,
      origine: [`C`],
      nota: `nessuna soglia di accuratezza fissata`,
    },
    {
      nome: `Regole`,
      valore: `prima il carico basso, poi l’alto; lunghezze da 2 a 5 (breve: fino a 3), 2 prove per lunghezza, stop con due errori alla stessa lunghezza`,
      origine: [`C`],
      nota: `ordine fisso: da controbilanciare`,
    },
    {
      nome: `Risposta`,
      valore: `verbale: il bambino digita le cifre; spaziale: tocca la tavola ridotta, con «Ricomincio»`,
      origine: [`C`],
      nota: `il tastierino aggiunge una componente visiva e spaziale`,
    },
  ],
  mancante: [
    `Criterio minimo sul giudizio, da fissare prima dello studio.`,
    `Controllo dell’interferenza dei tocchi.`,
    `Attendibilità, validità, norme.`,
  ],
  async esegui(e) {
    let t = e.s.config.materiale,
      n = Dr(e),
      r = Ei(n),
      i =
        t === `verbale`
          ? await wr(
              e.p,
              [...dr, ...fr, ...U.slice(1)].map((e) => ({
                testo: e,
                timbro: `prima`,
              })),
            )
          : null;
    (i && (e.s.extra.voce = i.descrizione),
      await messaggioEsaminatore(e, `Giudizio da solo`, `Leggi al bambino: «${ki[t]}»`, `Vai agli esempi`));
    for (let n of nr(V(`f3-pratica-giudizio-${t}`), 2, 20, 20, 30))
      await Gr(
        e,
        (
          await eseguiProva(
            e,
            `pratica-giudizio`,
            !0,
            {
              materiale: t,
              atteso: n.si ? `si` : `no`,
            },
            () => ji(e, t, i, n, 5e3),
          )
        ).corretto,
        ki[t],
      );
    for (let r of [`basso`, `alto`]) {
      await messaggioEsaminatore(
        e,
        `Giudizio da solo`,
        r === `basso` ? `Ora una serie senza interruzioni.` : `Un’altra serie, un po’ più veloce.`,
        `Inizia`,
      );
      let a = nr(V(`f3-solo-${t}-${r}`), n ? 4 : 12, 20, 20, 30);
      await eseguiProva(
        e,
        `solo-${r}`,
        !1,
        {
          materiale: t,
          condizione: `solo-${r}`,
        },
        async () => {
          let n = [];
          await e.p.pausa(800);
          for (let o of a) n.push(await ji(e, t, i, o, wi / Ti[r]));
          return {
            n_giudizi: n.length,
            giudizi_corretti: n.filter((e) => e.corretto).length,
            giudizi_mancati: n.filter((e) => e.mancato).length,
            tr_giudizi: n.map((e) => e.rt ?? `-`).join(` `),
          };
        },
      );
    }
    let a = (n, r, a, o) => {
      let s = o.map((e) => e.memoria).join(`-`);
      return eseguiProva(
        e,
        r ? `pratica` : n,
        r,
        {
          materiale: t,
          condizione: n,
          lunghezza: o.length,
          indice: a + 1,
          attesa: s,
        },
        async () => {
          (await messaggioEsaminatore(e, `Pronti`, `Quando il bambino è pronto, tocca «Via».`, `Via`),
            await e.p.pausa(800));
          let n = [];
          for (let r of o) {
            if (i) {
              await e.p.disegna(Fr());
              let t = performance.now();
              (await i.di(U[r.memoria]), await e.p.pausa(Math.max(0, 1e3 - (performance.now() - t))));
            } else {
              let t = await e.p.disegna(
                Nr([
                  {
                    i: r.memoria,
                  },
                ]),
              );
              await e.p.fino(t, 1e3);
            }
            (await e.p.disegna(``), await e.p.pausa(250));
            for (let a of r.giudizi) n.push(await ji(e, t, i, a, wi / r.giudizi.length));
          }
          let r,
            a = 0;
          if (i) {
            let t = await Hr(e, `I numeri, in ordine`, null);
            ((r = [...t.cifre].join(`-`)), (a = t.cancellazioni));
          } else {
            let t = await Ur(e, `In ordine`);
            ((r = t.risposta.join(`-`)), (a = t.ricomincio));
          }
          return {
            risposta: r,
            corretta: r === s,
            correzioni: a,
            n_giudizi: n.length,
            giudizi_corretti: n.filter((e) => e.corretto).length,
            giudizi_mancati: n.filter((e) => e.mancato).length,
            tr_giudizi: n.map((e) => e.rt ?? `-`).join(` `),
          };
        },
      );
    };
    await messaggioEsaminatore(e, `Ora con il ricordo`, `Leggi al bambino: «${Ai[t]}»`, `Vai agli esempi`);
    for (let n of [0, 1]) await Gr(e, (await a(`basso`, !0, n, Di(t, `pratica`, 2, n))).corretta, Ai[t]);
    for (let n of [`basso`, `alto`])
      for (
        await messaggioEsaminatore(
          e,
          `Ora la prova`,
          n === `basso`
            ? `Da adesso non dire se la risposta è giusta.`
            : `La regola è la stessa; ora è un po’ più veloce.`,
          `Inizia`,
        );
        ;
      ) {
        let i = prossimaProvaSpan(2, r, Mi(e.s, n), 2);
        if (!i) break;
        await a(n, !1, i.indice, Di(t, n, i.lunghezza, i.indice));
      }
  },
  esiti(e) {
    let t = Ei(e.config.versione !== `completa`),
      n = [`basso`, `alto`].map((n) => {
        let r = Mi(e, n);
        return {
          c: n,
          corrette: r.filter((e) => e.corretta).length,
          span: punteggiSpan(2, r, 2).span,
          completa: r.length > 0 && !prossimaProvaSpan(2, t, r, 2),
        };
      }),
      r = (t) => {
        let n = W(e, (e) => e.condizione === t);
        return quota(
          n.reduce((e, t) => e + Number(t.giudizi_corretti), 0),
          n.reduce((e, t) => e + Number(t.n_giudizi), 0),
        );
      },
      i = (t) =>
        q(
          mediana(
            W(e, (e) => e.condizione === t).flatMap((e) =>
              String(e.tr_giudizi)
                .split(` `)
                .filter((e) => e !== `-`)
                .map(Number),
            ),
          ),
        ),
      a = n.filter((e) => !e.completa).map((e) => `carico non completato: ${e.c}`);
    return (
      e.config.versione !== `completa` && a.push(`versione breve: indici non interpretabili`),
      {
        avvisi: a,
        indici: [
          {
            nome: `carico cognitivo: corrette a carico basso meno corrette a carico alto`,
            valore: n.every((e) => e.completa) ? n[0].corrette - n[1].corrette : null,
            ruolo: `primario`,
          },
          ...n.flatMap((e) => [
            {
              nome: `sequenze corrette, carico ${e.c}`,
              valore: e.corrette,
              ruolo: `secondario`,
            },
            {
              nome: `span, carico ${e.c}`,
              valore: e.span,
            },
            {
              nome: `giudizi esatti mentre ricorda, carico ${e.c} (quota)`,
              valore: r(e.c),
              ruolo: `secondario`,
            },
            {
              nome: `giudizi esatti da solo, ritmo ${e.c} (quota)`,
              valore: r(`solo-${e.c}`),
              ruolo: `secondario`,
            },
            {
              nome: `tempo del giudizio mentre ricorda, carico ${e.c}`,
              valore: i(e.c),
              unita: `ms`,
              ruolo: `esplorativo`,
            },
            {
              nome: `tempo del giudizio da solo, ritmo ${e.c}`,
              valore: i(`solo-${e.c}`),
              unita: `ms`,
              ruolo: `esplorativo`,
            },
          ]),
        ],
      }
    );
  },
};
