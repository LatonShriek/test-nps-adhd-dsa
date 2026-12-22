import { NOME_VELOCITA_B1, velocitaB1 } from '../domain/prove/velocita.js';
import { STIMOLI } from '../ui/stimoli.js';
import { differenza, interoCasuale, serie } from '../domain/statistica.js';
import { numero } from '../domain/origine.js';
import { dosePratica, eseguiProva, messaggioEsaminatore } from './svolgimento.js';
import { unTasto } from '../ui/palco.js';
import {
  indiciCondizione,
  ordineBlocchi,
  percentile,
  rallentamentoDopoErrore,
  sequenzaGoNoGo,
} from '../domain/prove/b1.js';

export const DISEGNO_GO = `<circle data-stimolo="go" cx="100" cy="40" r="20" fill="#f4f6f8"/>`;

export const DISEGNO_NOGO = `<path data-stimolo="nogo" d="M100 17L122 57H78Z" fill="#f4f6f8"/>`;

export const disegnaContatore = (e) =>
  e === null ? `` : STIMOLI.volto(172, 10, 6, !0) + STIMOLI.testo(188, 10.5, String(e), 9);

export async function eseguiBloccoGoNoGo(e, t, n, r, i, a, o) {
  let s = e.s.config,
    c = e.p,
    l = n === `premio`;
  for (let [u, d] of r.entries()) {
    let r = interoCasuale(e.caso, numero(s, `itiMin`), numero(s, `itiMax`));
    (
      await eseguiProva(
        e,
        t,
        i,
        {
          n_prova: u + 1,
          condizione: n,
          go: d,
          intervallo_ms: r,
        },
        async () => {
          let e = disegnaContatore(l ? o.n : null);
          await c.disegna(e);
          let t = c.tasti(unTasto(`tocca`, `Tocca`));
          await c.pausa(100);
          let n = await c.disegna(e + (d ? DISEGNO_GO : DISEGNO_NOGO)),
            u = t.raccogli(n, numero(s, `finestra`));
          u.catch(() => {});
          let f = await c.fino(n, numero(s, `stimolo`));
          (await c.disegna(e), await c.fino(n, numero(s, `finestra`)));
          let p = await u;
          t.togli();
          let m = p.rt === null ? null : Math.round(p.rt),
            h = d === (m !== null),
            g = l && h && (!d || (a !== null && m < a)),
            _ = r;
          return (
            g
              ? (await c.disegna(disegnaContatore(o.n + 1) + STIMOLI.volto(100, 40, 20, !0)),
                c.tono(c.oraAudio, 880, 120, 0.2))
              : i
                ? await c.disegna(STIMOLI.testo(100, 40, h ? `Giusto` : d ? `Dovevi toccare` : `Non dovevi toccare`))
                : l
                  ? await c.disegna(disegnaContatore(o.n) + STIMOLI.volto(100, 40, 20, !1))
                  : await c.disegna(e),
            await c.pausa(_),
            {
              risposto: m !== null,
              rt_ms: m,
              corretta: h,
              premio: g,
              durata_stimolo_ms: Math.round(f - n),
              tipo_input: p.tipo,
              tocchi_precoci: p.precoci,
              tocchi_extra: p.extra,
            }
          );
        },
      )
    ).premio && o.n++;
  }
}

export const compitoB1 = {
  id: `b1`,
  codice: `B1`,
  gruppo: `protocollo`,
  nome: `Go/No-Go con e senza ricompensa`,
  misura: `Controllo dell’impulso con e senza premio`,
  versione: `b1-0.6-provvisoria`,
  eta: [6, 17],
  risposta: `tempo`,
  consegna: `Quando compare il cerchio, tocca il pulsante il più in fretta possibile. Quando compare il triangolo, non toccare.`,
  campi: () => [
    {
      id: `blocchiN`,
      nome: `Prove per blocco (70% go)`,
      valore: 50,
      origine: [`PDF`],
    },
    {
      id: `stimolo`,
      nome: `Figura visibile (ms)`,
      valore: 500,
      origine: [`PDF`],
    },
    {
      id: `finestra`,
      nome: `Finestra di risposta (ms)`,
      valore: 1e3,
      origine: [`PDF`],
    },
    {
      id: `itiMin`,
      nome: `Intervallo minimo (ms)`,
      valore: 800,
      origine: [`PDF`],
    },
    {
      id: `itiMax`,
      nome: `Intervallo massimo (ms)`,
      valore: 1200,
      origine: [`PDF`],
    },
    {
      id: `calibrazione`,
      nome: `Prove go di calibrazione della soglia`,
      valore: 30,
      origine: [`D11`, `C`],
    },
    {
      id: `percentile`,
      nome: `Percentile per «veloce»`,
      valore: 75,
      origine: [`PDF`],
    },
  ],
  parametri: [
    {
      nome: `Risposta`,
      valore: `un solo pulsante`,
      origine: [`D16`],
    },
    {
      nome: `Blocchi`,
      valore: `4 da 50 (35 go, 15 no-go); ABBA o BAAB estratto per ogni bambino`,
      origine: [`PDF`],
    },
    {
      nome: `Tempi`,
      valore: `figura 500 ms, finestra 1000 ms dalla comparsa, intervallo 800–1200 ms dopo la finestra`,
      origine: [`PDF`, `C`],
    },
    {
      nome: `Ricompensa`,
      valore: `ricompensa sociale: volto sorridente, suono (880 Hz, 120 ms) e contatore di volti; sui go solo sotto la soglia; sui no-go se non tocca; altrimenti volto neutro`,
      origine: [`PDF`, `L`, `C`, `U`],
      nota: `volto sorridente dopo la risposta corretta e neutro altrimenti come in Kohls e colleghi, 2009 (go/no-go in 16 ragazzi con ADHD di 8–13 anni e 16 controlli; lì il neutro seguiva i falsi allarmi); aggiungere il neutro anche ai go lenti e ai mancati è una scelta di progetto. Il disegno del volto è proprio. Suono e contatore sono mantenuti dalla versione con gettoni`,
    },
    {
      nome: `Soglia`,
      valore: `75° percentile (interpolazione lineare) dei go di un blocco di sola calibrazione`,
      origine: [`D11`],
      nota: `30 prove è un segnaposto: la simulazione prevista non è stata fatta`,
    },
    {
      nome: `Pratica`,
      valore: `2 blocchi da 10 (6–8 anni) o 1 da 10, con riscontro`,
      origine: [`PDF`, `C`],
    },
    {
      nome: `d′`,
      valore: `correzione delle proporzioni: (successi + 0,5)/(n + 1)`,
      origine: [`C`],
    },
  ],
  mancante: [
    `Nessun premio reale ai bambini: la ricompensa è un volto sorridente sullo schermo (decisione dell’autore, 20/12/2026). Il volto sorridente è una ricompensa sociale, non un premio valorizzato; effetto da leggere con questo limite. Affidabilità e numero di prove non verificati con questa ricompensa.`,
    `Numero di prove di calibrazione: serve la simulazione prevista da D11.`,
  ],
  async esegui(e) {
    let t = e.s.config,
      n = dosePratica(e.s.etaAnni),
      r = {
        n: 0,
      };
    await e.p.preparaAudio();
    for (let t = 1; t <= n.blocchi; t++)
      await eseguiBloccoGoNoGo(e, `pratica-${t}`, `neutro`, sequenzaGoNoGo(e.caso, 7, 3), !0, null, r);
    (await messaggioEsaminatore(
      e,
      `Solo cerchi`,
      `Adesso compaiono solo cerchi: tocca il pulsante il più in fretta possibile.`,
      `Inizia`,
    ),
      await eseguiBloccoGoNoGo(
        e,
        `calibrazione`,
        `calibrazione`,
        serie(numero(t, `calibrazione`), () => !0),
        !0,
        null,
        r,
      ));
    let i = e.s.prove
        .filter((e) => e.blocco === `calibrazione` && !e.annullata && e.risposto)
        .map((e) => Number(e.rt_ms)),
      a = percentile(i, numero(t, `percentile`) / 100);
    ((e.s.extra.soglia_veloce_ms = a), (e.s.extra.go_di_calibrazione_validi = i.length));
    let o = ordineBlocchi(e.caso);
    e.s.extra.ordine_blocchi = o.join(` `);
    for (let [n, i] of o.entries()) {
      await messaggioEsaminatore(
        e,
        `Parte ${n + 1} di 4`,
        i === `premio`
          ? `In questa parte, se rispondi bene, compare un volto sorridente: rispondi in fretta al cerchio e fermati davanti al triangolo.`
          : `In questa parte non compaiono volti. Rispondi al cerchio, non al triangolo.`,
        `Inizia`,
      );
      let o = Math.round(numero(t, `blocchiN`) * 0.3);
      await eseguiBloccoGoNoGo(e, `blocco-${n + 1}`, i, sequenzaGoNoGo(e.caso, numero(t, `blocchiN`) - o, o), !1, a, r);
    }
    e.s.extra.gettoni = r.n;
    e.s.extra.volti_sorridenti = r.n;
  },
  esiti(e) {
    let t = indiciCondizione(e, `neutro`),
      n = indiciCondizione(e, `premio`),
      r = [];
    for (let [e, i] of [
      [`neutro`, t],
      [`premio`, n],
    ])
      (i.omissioni !== null && i.omissioni >= 0.2 && r.push(`omissioni al 20% o più (${e})`),
        i.blocchi < 2 && r.push(`meno di 2 blocchi (${e})`));
    return (
      Number(e.extra.go_di_calibrazione_validi ?? 0) < numero(e.config, `calibrazione`) * 0.8 &&
        r.push(`pochi go validi nella calibrazione della soglia`),
      {
        avvisi: r,
        indici: [
          {
            nome: `effetto ricompensa (K4): commissioni neutro − premio`,
            valore: differenza(t.commissioni, n.commissioni),
            ruolo: `primario`,
          },
          ...[
            [`neutro`, t],
            [`premio`, n],
          ].flatMap(([e, t]) => [
            {
              nome: `commissioni ${e} (quota)`,
              valore: t.commissioni,
            },
            {
              nome: `omissioni ${e} (quota)`,
              valore: t.omissioni,
            },
            {
              nome: `CV TR go ${e}`,
              valore: t.cv,
            },
            {
              nome: `d′ ${e}`,
              valore: t.d,
            },
            {
              nome: `criterio c ${e}`,
              valore: t.c,
            },
            ...(e === `premio` ? [{ nome: `go premiati (quota)`, valore: t.premiati }] : []),
          ]),
          {
            nome: NOME_VELOCITA_B1,
            valore: velocitaB1(e),
            unita: `ms`,
            ruolo: `esplorativo`,
          },
          {
            nome: `rallentamento dopo errore`,
            valore: rallentamentoDopoErrore(e),
            unita: `ms`,
            ruolo: `esplorativo`,
          },
          {
            nome: `soglia «veloce»`,
            valore: e.extra.soglia_veloce_ms ?? null,
            unita: `ms`,
          },
        ],
      }
    );
  },
};
