import { NOME_VELOCITA_B5, velocitaB5 } from '../domain/prove/velocita.js';
import { elencoNumeri, interoCasuale, mescola, serie } from '../domain/statistica.js';
import { numero } from '../domain/origine.js';
import { dosePratica, eseguiProva, messaggioEsaminatore } from './svolgimento.js';
import { dueTasti } from '../ui/palco.js';
import { STIMOLI } from '../ui/stimoli.js';
import { categoriaRisposta, indiciPreparazione, ordineAttese } from '../domain/prove/b5.js';

export const SEGNALE_PREPARAZIONE = `<circle data-stimolo="preparazione" cx="100" cy="40" r="5" fill="#f4f6f8"/>`;

export async function eseguiBloccoPreparazione(e, t, n, r) {
  let i = e.s.config,
    a = e.p,
    o = mescola(
      e.caso,
      serie(r.length, (e) => (e % 2 ? `destra` : `sinistra`)),
    );
  for (let [s, c] of r.entries()) {
    let l = o[s],
      u = interoCasuale(e.caso, numero(i, `itiMin`), numero(i, `itiMax`));
    await eseguiProva(
      e,
      t,
      n,
      {
        n_prova: s + 1,
        attesa_ms: c,
        precedente_ms: s ? r[s - 1] : null,
        verso: l,
        intervallo_ms: u,
      },
      async () => {
        (await a.disegna(``), await a.pausa(u));
        let e = a.tasti(
            dueTasti(
              [`sinistra`, `Sinistra`, `<path d="M26 4L8 12l18 8z" fill="#1c2430"/>`],
              [`destra`, `Destra`, `<path d="M14 4l18 8-18 8z" fill="#1c2430"/>`],
            ),
          ),
          t = await a.disegna(SEGNALE_PREPARAZIONE);
        await a.fino(t, c);
        let r = await a.disegna(STIMOLI.freccia(100, 40, l, 1.2)),
          o = await e.raccogli(r, numero(i, `finestra`));
        e.togli();
        let s = o.rt === null ? null : Math.round(o.rt),
          d = categoriaRisposta(s, o.precoci, o.scelta, l, numero(i, `minimo`));
        return (
          (d === `anticipazione` || n) &&
            (await a.disegna(
              STIMOLI.testo(
                100,
                40,
                d === `anticipazione`
                  ? `Troppo presto`
                  : d === `corretta`
                    ? `Giusto`
                    : d === `omissione`
                      ? `Troppo tardi`
                      : `Lato sbagliato`,
              ),
            ),
            await a.pausa(800)),
          {
            risposta: o.scelta,
            rt_ms: s,
            categoria: d,
            corretta: d === `corretta`,
            attesa_misurata_ms: Math.round(r - t),
            tocchi_precoci: o.precoci,
            tipo_input: o.tipo,
          }
        );
      },
    );
  }
}

export const compitoB5 = {
  id: `b5`,
  codice: `B5`,
  gruppo: `protocollo`,
  nome: `Preparazione temporale`,
  misura: `Uso del tempo che passa per prepararsi (esplorativo)`,
  versione: `b5-0.3-provvisoria`,
  eta: [6, 17],
  risposta: `tempo`,
  consegna: `Prima compare un punto, poi una freccia. Tocca il tasto nella direzione della freccia appena la vedi. Non toccare prima.`,
  campi: () => [
    {
      id: `attese`,
      nome: `Attese (ms)`,
      valore: `600, 1200, 1800`,
      origine: [`PDF`],
    },
    {
      id: `perAttesa`,
      nome: `Prove per attesa in ogni blocco`,
      valore: 15,
      origine: [`PDF`],
    },
    {
      id: `blocchi`,
      nome: `Blocchi`,
      valore: 2,
      origine: [`PDF`],
    },
    {
      id: `itiMin`,
      nome: `Intervallo minimo (ms)`,
      valore: 1e3,
      origine: [`PDF`],
    },
    {
      id: `itiMax`,
      nome: `Intervallo massimo (ms)`,
      valore: 1500,
      origine: [`PDF`],
    },
    {
      id: `minimo`,
      nome: `Sotto questo tempo: anticipazione (ms)`,
      valore: 150,
      origine: [`PDF`],
    },
    {
      id: `finestra`,
      nome: `Finestra di risposta (ms)`,
      valore: 2e3,
      origine: [`C`],
    },
  ],
  parametri: [
    {
      nome: `Prove`,
      valore: `90 (30 per attesa) in 2 blocchi`,
      origine: [`PDF`],
    },
    {
      nome: `Ordine`,
      valore: `coppie attesa precedente→corrente bilanciate per quanto possibile`,
      origine: [`C`],
    },
    {
      nome: `Segnale`,
      valore: `punto visibile per tutta l’attesa`,
      origine: [`PDF`, `C`],
    },
    {
      nome: `Anticipazione`,
      valore: `tocco durante l’attesa o sotto 150 ms: esclusa`,
      origine: [`PDF`, `C`],
    },
    {
      nome: `TR usati`,
      valore: `solo risposte corrette, non anticipate`,
      origine: [`D7`],
    },
    {
      nome: `Effetto sequenziale`,
      valore: `la prima prova di ogni blocco non ha precedente`,
      origine: [`C`],
    },
  ],
  mancante: [`Finestra di risposta non indicata dal protocollo.`],
  async esegui(e) {
    let t = e.s.config,
      n = elencoNumeri(t, `attese`),
      r = dosePratica(e.s.etaAnni);
    for (let t = 1; t <= r.blocchi; t++)
      await eseguiBloccoPreparazione(
        e,
        `pratica-${t}`,
        !0,
        mescola(
          e.caso,
          serie(r.prove, (e) => n[e % n.length]),
        ),
      );
    for (let r = 1; r <= numero(t, `blocchi`); r++)
      (await messaggioEsaminatore(e, `Parte ${r} di ${t.blocchi}`, `Tocca appena vedi la freccia, non prima.`, `Inizia`),
        await eseguiBloccoPreparazione(e, `blocco-${r}`, !1, ordineAttese(e.caso, n, numero(t, `perAttesa`))));
  },
  esiti(e) {
    let t = indiciPreparazione(e),
      n = [];
    return (
      t.anticipazioni !== null && t.anticipazioni > 0.3 && n.push(`oltre il 30% di anticipazioni: compito non valido`),
      t.perAttesa.some((e) => e.n < 20) && n.push(`meno di 20 prove valide per almeno un’attesa`),
      {
        avvisi: n,
        indici: [
          {
            nome: `effetto dell’attesa corrente (corta − lunga)`,
            valore: t.effettoFP,
            unita: `ms`,
            ruolo: `primario`,
          },
          {
            nome: `effetto sequenziale (dopo lunga − dopo corta)`,
            valore: t.sequenziale,
            unita: `ms`,
            ruolo: `primario`,
          },
          {
            nome: NOME_VELOCITA_B5,
            valore: velocitaB5(e),
            unita: `ms`,
            ruolo: `esplorativo`,
          },
          ...t.perAttesa.map((e) => ({
            nome: `media TR corretti, attesa ${e.a} ms (${e.n} prove)`,
            valore: e.m,
            unita: `ms`,
          })),
          {
            nome: `anticipazioni (quota)`,
            valore: t.anticipazioni,
          },
          {
            nome: `omissioni (quota)`,
            valore: t.omissioni,
          },
          {
            nome: `errori di scelta (quota)`,
            valore: t.errori,
          },
          {
            nome: `CV TR corretti [D2]`,
            valore: t.cv,
            ruolo: `esplorativo`,
          },
        ],
      }
    );
  },
};
