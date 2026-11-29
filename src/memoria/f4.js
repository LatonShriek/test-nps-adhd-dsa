import { Bi, Fi, Ii, Pi } from '../domain/memoria/f3.js';
import { Fr, _r, wr } from './materiale.js';
import { Gi, Ki, Ui, qi } from '../domain/memoria/f4.js';
import { eseguiProva, messaggioEsaminatore } from '../tasks/svolgimento.js';
import { Dr, Er, Or, U, ur } from '../domain/memoria/materiale.js';
import { Gr, Hr } from './comune.js';
import { STIMOLI } from '../ui/stimoli.js';
import { ar } from '../domain/memoria/costruzione.js';
import { V } from '../domain/memoria/liste.js';
import { differenza, mediana, mescola, quota } from '../domain/statistica.js';
import { W, q } from '../domain/memoria/comune.js';

export const Vi = (e = []) =>
  Array.from(
    {
      length: 9,
    },
    (t, n) => {
      let r = Bi(n),
        i = e.find((e) => e.c === n);
      return `<rect data-casella="${n}" x="${r.x}" y="${r.y}" width="${Ii}" height="${Ii}" rx="2" fill="#6f87a6"/>${i ? _r(i.s, r.x + Ii / 2, r.y + Ii / 2, 8) : ``}`;
    },
  ).join(``);

export const Hi = (e) => `<g data-avviso="${e}">${_r(e, 30, 52, 12)}</g>`;

export const Wi = (e) =>
  `<g data-freccia="${e}" transform="translate(170 52) rotate(${Ui[e]})"><path d="M-16-5H2V-14L18 0 2 14V5H-16Z" fill="#fff"/></g>`;

export async function Ji(e, t, n, r, i, a, o) {
  let s = {
      materiale: t,
      carico: r.carico,
      n_passi: r.passi.length,
      iniziali: r.iniziali.join(` `),
    },
    c = [],
    l = await eseguiProva(e, i, a, s, async () => {
      if (
        ((c.length = 0),
        await messaggioEsaminatore(e, `Pronti`, `Quando il bambino è pronto, tocca «Via».`, `Via`),
        await e.p.pausa(600),
        n)
      ) {
        (await e.p.disegna(Fr()), await e.p.pausa(500));
        for (let [t, i] of r.iniziali.entries()) (await n.di(Gi(t)), await n.di(U[i]), await e.p.pausa(900));
      } else
        (await e.p.disegna(
          Vi(
            r.iniziali.map((e, t) => ({
              c: e,
              s: t,
            })),
          ),
        ),
          await e.p.pausa(2e3 * r.carico));
      (await e.p.disegna(n ? `` : Vi()), await e.p.pausa(1e3));
      for (let [i, a] of r.passi.entries()) c.push(await Yi(e, t, n, a, i));
      let i = [];
      for (let t of o)
        if (n)
          (await e.p.disegna(Fr()), await n.di(Gi(t)), (i[t] = Number((await Hr(e, `Il suo ultimo numero`, 1)).cifre)));
        else {
          let n = e.p.tasti(
              Array.from(
                {
                  length: 9,
                },
                (e, t) => ({
                  id: `c${t}`,
                  etichetta: `casella ${t}`,
                  x: Bi(t).x,
                  y: Bi(t).y,
                  l: Ii,
                  a: Ii,
                  classe: `zona`,
                }),
              ),
            ),
            r = await e.p.disegna(Vi() + Hi(t) + STIMOLI.testo(30, 74, `Dov’era?`, 6)),
            a = await n.raccogli(r, null);
          (await e.p.pausa(300), n.togli(), (i[t] = Number(a.scelta.slice(1))));
        }
      await e.p.disegna(``);
      let a = r.finali.filter((e, t) => i[t] === e).length;
      return {
        finali: r.finali.join(` `),
        risposta: i.join(` `),
        legami_giusti: a,
        corretta: a === r.carico,
      };
    });
  for (let n of c)
    e.s.prove.push({
      ...n,
      blocco: a ? `pratica-passo` : `passo`,
      pratica: a,
      annullata: !1,
      carico: r.carico,
      materiale: t,
      prova_corretta: l.corretta,
    });
  return (await e.salva(), l);
}

export async function Yi(e, t, n, r, i) {
  (n ? (await e.p.disegna(Fr()), await n.di(Gi(r.legame))) : await e.p.disegna(Vi() + Hi(r.legame)),
    await e.p.pausa(r.intervallo));
  let a = e.p.tasti(Ki),
    o;
  o = n
    ? (await n.di(U[r.dopo])).fine
    : await e.p.disegna(
        Vi(
          r.operazione === `trasformazione`
            ? []
            : [
                {
                  c: r.dopo,
                  s: r.legame,
                },
              ],
        ) +
          Hi(r.legame) +
          (r.direzione ? Wi(r.direzione) : ``),
      );
  let s = await a.raccogli(o, null);
  return (
    a.togli(),
    await e.p.disegna(n ? `` : Vi()),
    await e.p.pausa(500),
    {
      blocco: ``,
      pratica: !1,
      annullata: !1,
      passo: i + 1,
      legame: r.legame,
      operazione: r.operazione,
      cambio_legame: r.stesso === null ? null : !r.stesso,
      intervallo_ms: r.intervallo,
      direzione: r.direzione,
      prima: r.prima,
      dopo: r.dopo,
      tr_ms: s.rt === null ? null : Math.round(s.rt),
      tocchi_precoci: s.precoci,
    }
  );
}

export const compitoF4 = {
  id: `r4`,
  codice: `F4`,
  gruppo: `ricerca`,
  nome: `Aggiornamento`,
  misura: `Recupero, sostituzione, trasformazione e rimozione`,
  versione: `r4-0.1-provvisoria`,
  eta: [6, 110],
  risposta: `tempo`,
  consegna: `Per l’esaminatore: scegli il materiale. Il bambino tocca il tablet.`,
  campi: () => [Or([`verbale`, `visuospaziale`]), Er],
  parametri: [
    {
      nome: `Legami`,
      valore: `verbale: animale e cifra; spaziale: simbolo (cerchio, triangolo, croce, rombo) e casella di una griglia 3 × 3; 2 e poi 3 legami`,
      origine: [`U`, `C`],
      nota: `la griglia sostituisce la tavola irregolare perché «di una casella» sia definito; simboli nominabili e di colore diverso`,
    },
    {
      nome: `Operazioni`,
      valore: `sostituzione (nuovo valore), nessun cambio (stesso valore ripresentato), trasformazione (freccia, solo spaziale); legame uguale o diverso dal passo precedente`,
      origine: [`U`, `C`],
      nota: `adattamento di Claude ispirato alla scomposizione di Ecker e colleghi, vista solo in estratto: non è il loro compito. Le operazioni non sono isolate: «nessun cambio» richiede comunque lettura e confronto, la freccia anche un movimento mentale`,
    },
    {
      nome: `Tempo per rimuovere`,
      valore: `tra l’avviso e il contenuto: 200 o ${Pi} ms; l’indice usa le sole sostituzioni`,
      origine: [`C`],
      nota: `durante l’intervallo lungo si può anche solo prepararsi o ripassare: la differenza non prova la rimozione`,
    },
    {
      nome: `Quantità`,
      valore: `per carico 6 prove (breve: 3) di 4, 6 o 8 passi; circa metà dei passi sono sostituzioni`,
      origine: [`C`],
      nota: `i tipi di passo sono casuali con seme fisso: le combinazioni non sono tutte bilanciate`,
    },
    {
      nome: `Tempi`,
      valore: `passo a ritmo libero con «Fatto»; tempo dalla comparsa del contenuto, nel verbale dalla fine della parola`,
      origine: [`U`, `C`],
    },
  ],
  mancante: [
    `Verifica che il bambino aggiorni a ogni passo e non solo alla fine.`,
    `Trasformazione verbale senza calcolo o alfabeto.`,
    `Attendibilità dei punteggi basati sui tempi.`,
    `Validità, norme.`,
  ],
  async esegui(e) {
    let t = e.s.config.materiale,
      n =
        t === `verbale`
          ? await wr(
              e.p,
              [...ur.map((e, t) => Gi(t)), ...U.slice(1)].map((e) => ({
                testo: e,
                timbro: `prima`,
              })),
            )
          : null;
    (n && (e.s.extra.voce = n.descrizione),
      await messaggioEsaminatore(e, `Regola`, `Leggi al bambino: «${qi[t]}»`, `Vai agli esempi`));
    let r = ar(V(`f4-pratica-${t}`), 2, 2, t === `visuospaziale`, 200, Pi);
    for (let i of r) await Gr(e, (await Ji(e, t, n, i, `pratica`, !0, [0, 1])).corretta, qi[t]);
    await messaggioEsaminatore(e, `Ora la prova`, `Da adesso non dire se la risposta è giusta.`, `Inizia`);
    for (let r of [2, 3]) {
      r === 3 && (await messaggioEsaminatore(e, `Pausa`, `Ora sono tre.`));
      let i = V(`f4-ordine-${t}-${r}`);
      for (let a of Fi(t, r, Dr(e))) {
        let o = mescola(
          i,
          Array.from(
            {
              length: r,
            },
            (e, t) => t,
          ),
        );
        await Ji(e, t, n, a, `carico-${r}`, !1, o);
      }
    }
  },
  esiti(e) {
    let t = W(e, (e) => e.blocco !== `passo`),
      n = W(e, (e) => e.blocco === `passo`),
      r = (e) =>
        mediana(
          n.filter((t) => t.prova_corretta === !0 && typeof t.tr_ms == `number` && e(t)).map((e) => Number(e.tr_ms)),
        ),
      i = (e) => e.operazione === `sostituzione`,
      a = e.config.versione === `completa` ? [] : [`versione breve: indici non interpretabili`];
    return (
      a.push(
        `i tempi usano solo le prove con tutti i legami finali giusti: ${t.filter((e) => e.corretta === !0).length} su ${t.length}`,
      ),
      {
        avvisi: a,
        indici: [
          ...[2, 3].map((e) => {
            let n = t.filter((t) => t.carico === e);
            return {
              nome: `legami finali giusti con ${e} legami (quota)`,
              valore: quota(
                n.reduce((e, t) => e + Number(t.legami_giusti), 0),
                n.length * e,
              ),
              ruolo: `primario`,
            };
          }),
          {
            nome: `recupero: tempo quando cambia il legame meno quando resta lo stesso`,
            valore: q(
              differenza(
                r((e) => e.cambio_legame === !0),
                r((e) => e.cambio_legame === !1),
              ),
            ),
            unita: `ms`,
            ruolo: `esplorativo`,
          },
          {
            nome: `sostituzione: tempo con nuovo valore meno senza cambio`,
            valore: q(
              differenza(
                r(i),
                r((e) => e.operazione === `nessun_cambio`),
              ),
            ),
            unita: `ms`,
            ruolo: `esplorativo`,
          },
          ...(e.config.materiale === `visuospaziale`
            ? [
                {
                  nome: `trasformazione: tempo con freccia meno con sostituzione`,
                  valore: q(
                    differenza(
                      r((e) => e.operazione === `trasformazione`),
                      r(i),
                    ),
                  ),
                  unita: `ms`,
                  ruolo: `esplorativo`,
                },
              ]
            : []),
          {
            nome: `rimozione: tempo della sostituzione dopo intervallo breve meno dopo lungo`,
            valore: q(
              differenza(
                r((e) => i(e) && e.intervallo_ms === 200),
                r((e) => i(e) && e.intervallo_ms === 1500),
              ),
            ),
            unita: `ms`,
            ruolo: `esplorativo`,
          },
        ],
      }
    );
  },
};

// Versione del protocollo: stesso motore del modulo di ricerca, solo materiale visuospaziale.
// Ha preso il posto di A3 (n-back) per decisione dell'autore del 28/11/2026: vedi docs/RAZIONALE.md.
export const compitoF4Protocollo = {
  ...compitoF4,
  id: `f4`,
  gruppo: `protocollo`,
  nome: `Aggiornamento visuospaziale`,
  versione: `f4-0.1-provvisoria`,
  eta: [6, 17],
  consegna: `Il bambino tocca il tablet. Leggi le istruzioni quando compaiono.`,
  campi: () => [Or([`visuospaziale`]), Er],
  parametri: [
    {
      ...compitoF4.parametri[0],
      valore: `simbolo (cerchio, triangolo, croce, rombo) e casella di una griglia 3 × 3; 2 e poi 3 legami`,
    },
    { ...compitoF4.parametri[1], valore: `sostituzione (nuovo posto), nessun cambio (stesso posto ripresentato), trasformazione (freccia di una casella); legame uguale o diverso dal passo precedente` },
    compitoF4.parametri[2],
    compitoF4.parametri[3],
    { ...compitoF4.parametri[4], valore: `passo a ritmo libero con «Fatto»; tempo dalla comparsa del contenuto` },
  ],
  mancante: compitoF4.mancante.filter((m) => !m.startsWith(`Trasformazione verbale`)),
};
