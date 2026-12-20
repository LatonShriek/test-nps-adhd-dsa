import { STIMOLI } from '../ui/stimoli.js';
import { numero } from '../domain/origine.js';
import { dueTasti } from '../ui/palco.js';
import { eseguiProva, messaggioEsaminatore } from './svolgimento.js';
import { BLOCCHI_CF, bloccoCF, indiciCuoriFiori, SOGLIA_ANTICIPO_MS } from '../domain/prove/cuori-fiori.js';

const LATO_X = { sinistra: 45, destra: 155 };

// Disegni propri (forme geometriche semplici, nessun personaggio né marchio).
export const disegnaFigura = (figura, lato) => {
  const x = LATO_X[lato];
  return figura === `cuore`
    ? `<path data-stimolo="cuore" transform="translate(${x - 100} -12)" d="M100 52C80 38 74 28 74 20c0-8 6-13 13-13 6 0 10 3 13 9 3-6 7-9 13-9 7 0 13 5 13 13 0 8-6 18-26 32z" fill="#f4f6f8"/>`
    : `<g data-stimolo="fiore" fill="#f4f6f8" transform="translate(${x} 38)">` +
        [0, 72, 144, 216, 288]
          .map((a) => `<circle cx="0" cy="-11" r="8" transform="rotate(${a})"/>`)
          .join(``) +
        `<circle cx="0" cy="0" r="6" fill="#1c2430"/></g>`;
};

export const TESTI_CF = {
  congruente: `Quando compare un cuore, tocca il pulsante dalla stessa parte del cuore.`,
  incongruente: `Adesso compare un fiore: tocca il pulsante dalla parte opposta al fiore.`,
  misto: `Adesso compaiono cuori e fiori mescolati. Cuore: stessa parte. Fiore: parte opposta.`,
};

const tastiCF = () => dueTasti([`sinistra`, `Sinistra`], [`destra`, `Destra`]);

async function eseguiBloccoCF(e, nome, tipo, sequenza, pratica) {
  const s = e.s.config,
    c = e.p;
  for (const [i, d] of sequenza.entries()) {
    await eseguiProva(
      e,
      nome,
      pratica,
      { n_prova: i + 1, condizione: tipo, figura: d.figura, lato: d.lato, regola: d.regola, attesa: d.attesa },
      async () => {
        await c.disegna(``);
        const t = c.tasti(tastiCF());
        await c.pausa(100);
        const n = await c.disegna(disegnaFigura(d.figura, d.lato)),
          u = t.raccogli(n, numero(s, `finestra`));
        u.catch(() => {});
        const f = await c.fino(n, numero(s, `stimolo`));
        await c.disegna(``);
        await c.fino(n, numero(s, `finestra`));
        const p = await u;
        t.togli();
        const rt = p.rt === null ? null : Math.round(p.rt),
          giusta = p.scelta === d.attesa;
        if (pratica)
          await c.disegna(STIMOLI.testo(100, 40, p.scelta === null ? `Tocca in fretta` : giusta ? `Giusto` : `Sbagliato`));
        await c.pausa(pratica ? 600 : 0);
        return {
          risposta: p.scelta,
          rt_ms: rt,
          corretta: giusta,
          anticipata: rt !== null && rt < SOGLIA_ANTICIPO_MS,
          durata_stimolo_ms: Math.round(f - n),
          tipo_input: p.tipo,
          tocchi_precoci: p.precoci,
          tocchi_extra: p.extra,
        };
      },
    );
  }
}

export const compitoCF = {
  id: `cuori-fiori`,
  codice: `CF`,
  gruppo: `protocollo`,
  nome: `Cuori e fiori`,
  misura: `Inibizione di una risposta spontanea e cambio di regola`,
  versione: `cf-0.1-provvisoria`,
  eta: [6, 17],
  risposta: `tempo`,
  consegna: TESTI_CF.congruente,
  campi: () => [
    { id: `proveBlocco`, nome: `Prove per blocco`, valore: 40, origine: [`C`] },
    { id: `stimolo`, nome: `Figura visibile (ms)`, valore: 750, origine: [`L`, `U`] },
    { id: `finestra`, nome: `Durata totale della prova (ms)`, valore: 1250, origine: [`L`, `C`] },
    { id: `provePratica`, nome: `Prove di pratica per blocco`, valore: 6, origine: [`L`, `C`] },
  ],
  parametri: [
    {
      nome: `Blocchi`,
      valore: `congruente, incongruente, misto, sempre in quest’ordine`,
      origine: [`L`, `U`],
      nota: `Davidson et al. 2006: ordine fisso; il misto serve dopo aver visto le due regole. Confermato dall’autore`,
    },
    {
      nome: `Prove per blocco`,
      valore: `40 (misto: 20 cuori e 20 fiori); metà a sinistra e metà a destra per ogni figura`,
      origine: [`C`, `U`],
      nota: `Nel lavoro di riferimento sono 20. Il raddoppio è scelta di progetto richiesta dall’autore; l’affidabilità non è stata stimata`,
    },
    {
      nome: `Tempi`,
      valore: `figura 750 ms; prova totale 1250 ms (figura 750 + intervallo 500)`,
      origine: [`L`, `U`],
      nota: `Davidson et al. 2006: 750 ms da 7 anni, 2.500 ms sotto i 7 anni. Qui 750 ms per tutte le età: decisione dell’autore. L’effetto sui sei anni non è documentato`,
    },
    {
      nome: `Risposta`,
      valore: `due pulsanti, sinistra e destra, toccati con la mano dominante`,
      origine: [`C`],
      nota: `Nel lavoro di riferimento: scatola con due tasti premuti con i pollici`,
    },
    {
      nome: `Pratica`,
      valore: `6 prove con riscontro per congruente e incongruente, ripetute una volta se le corrette sono meno del 75%; nessuna pratica prima del misto`,
      origine: [`L`, `C`],
      nota: `Davidson et al. 2006: criterio 75–80% e regole dette a voce, al massimo due blocchi; il numero esatto di prove per Dots non è indicato`,
    },
    {
      nome: `Punteggi`,
      valore: `per blocco: quota corrette, tempo mediano delle corrette, quota anticipate (sotto 200 ms); costo di interferenza e costo del misto`,
      origine: [`L`, `C`],
      nota: `Misure come in Davidson et al. 2006. I due costi sono scelte di progetto`,
    },
    {
      nome: `Stimoli`,
      valore: `cuore e fiore disegnati per il progetto; nessun materiale esterno`,
      origine: [`C`],
    },
  ],
  mancante: [
    `Affidabilità dei punteggi non stimata: serve il test-retest o la split-half del pilota.`,
    `Con 6 anni e 750 ms l’accuratezza potrebbe essere bassa: da verificare nel collaudo.`,
    `Nessuna norma: i punteggi si leggono come posizione rispetto ai controlli del campione.`,
  ],
  async esegui(e) {
    const t = e.s.config,
      nProve = numero(t, `proveBlocco`),
      nPratica = numero(t, `provePratica`);
    for (const tipo of BLOCCHI_CF) {
      await messaggioEsaminatore(e, tipo === `misto` ? `Cuori e fiori mescolati` : `Cuori e fiori`, TESTI_CF[tipo], `Inizia`);
      if (tipo !== `misto`) {
        for (let k = 1; k <= 2; k++) {
          await eseguiBloccoCF(e, `pratica-${tipo}-${k}`, tipo, bloccoCF(e.caso, tipo, nPratica), !0);
          const ultime = e.s.prove.filter((x) => x.blocco === `pratica-${tipo}-${k}` && !x.annullata),
            giuste = ultime.filter((x) => x.corretta).length;
          if (giuste / ultime.length >= 0.75) break;
          if (k === 1) await messaggioEsaminatore(e, `Riprova`, `Ripeti la regola a voce: ${TESTI_CF[tipo]}`, `Riprova`);
        }
        await messaggioEsaminatore(e, `Ora si fa sul serio`, `Adesso non ti dico se è giusto o sbagliato.`, `Inizia`);
      }
      await eseguiBloccoCF(e, tipo, tipo, bloccoCF(e.caso, tipo, nProve), !1);
    }
  },
  esiti(e) {
    const r = indiciCuoriFiori(e),
      avvisi = [];
    for (const t of BLOCCHI_CF) {
      const b = r.blocchi[t];
      b.accuratezza !== null && b.accuratezza < 0.6 && avvisi.push(`accuratezza sotto il 60% (${t})`);
      b.anticipate !== null && b.anticipate > 0.1 && avvisi.push(`più del 10% di risposte anticipate (${t})`);
    }
    const fmt = (n, v, u) => ({ nome: n, valore: v, ...(u ? { unita: u } : {}) });
    return {
      avvisi,
      indici: [
        { ...fmt(`quota corrette incongruente`, r.blocchi.incongruente.accuratezza), ruolo: `primario` },
        { ...fmt(`costo di interferenza, accuratezza (congruente − incongruente)`, r.costoInterferenzaAcc), ruolo: `secondario` },
        { ...fmt(`costo di interferenza, tempo (incongruente − congruente)`, r.costoInterferenzaTr, `ms`), ruolo: `secondario` },
        { ...fmt(`costo del misto, accuratezza (incongruente − misto)`, r.costoMistoAcc), ruolo: `secondario` },
        { ...fmt(`costo del misto, tempo (misto − incongruente)`, r.costoMistoTr, `ms`), ruolo: `secondario` },
        ...BLOCCHI_CF.flatMap((t) => [
          ...(t === `incongruente` ? [] : [fmt(`quota corrette ${t}`, r.blocchi[t].accuratezza)]),
          fmt(`tempo mediano corrette ${t}`, r.blocchi[t].tr, `ms`),
          fmt(`quota anticipate ${t}`, r.blocchi[t].anticipate),
        ]),
      ],
    };
  },
};
