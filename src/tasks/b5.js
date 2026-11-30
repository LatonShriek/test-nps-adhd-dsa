import { NOME_VELOCITA_B5, velocitaB5 } from '../domain/prove/velocita.js';
import { elencoNumeri, mescola, serie } from '../domain/statistica.js';
import { numero } from '../domain/origine.js';
import { dosePratica, eseguiProva, messaggioEsaminatore } from './svolgimento.js';
import { unTasto } from '../ui/palco.js';
import { STIMOLI } from '../ui/stimoli.js';
import { categoriaRisposta, indiciPreparazione, ordineAttese } from '../domain/prove/b5.js';

export const SEGNALE_PREPARAZIONE = `<path data-stimolo="preparazione" d="M95 40h10M100 35v10" stroke="#ffd34d" stroke-width="1.5" fill="none"/>`;

export const BERSAGLIO = `<g transform="translate(100 40) rotate(90) scale(1.2)"><path data-stimolo="bersaglio" d="M-18-4.5H2V-13L19 0 2 13V4.5H-18Z" fill="#f4f6f8"/></g>`;

export async function eseguiBloccoPreparazione(seduta, blocco, pratica, attese) {
  const cfg = seduta.s.config;
  const palco = seduta.p;
  for (const [i, attesa] of attese.entries()) {
    const intervallo = numero(cfg, `intervallo`);
    const dati = { n_prova: i + 1, attesa_ms: attesa, precedente_ms: i ? attese[i - 1] : null, intervallo_ms: intervallo };
    await eseguiProva(seduta, blocco, pratica, dati, async () => {
      await palco.disegna(``);
      await palco.pausa(intervallo);
      const tasti = palco.tasti(unTasto(`tocca`, `Tocca`));
      const avviso = await palco.disegna(SEGNALE_PREPARAZIONE);
      palco.tono(palco.oraAudio, numero(cfg, `tonoHz`), numero(cfg, `tonoMs`));
      await palco.fino(avviso, attesa);
      const comparsa = await palco.disegna(BERSAGLIO);
      const r = await tasti.raccogli(comparsa, numero(cfg, `finestra`));
      tasti.togli();
      const rt = r.rt === null ? null : Math.round(r.rt);
      const categoria = categoriaRisposta(rt, r.precoci, r.scelta, `tocca`, numero(cfg, `minimo`));
      if (categoria === `anticipazione` || pratica) {
        const testo = { anticipazione: `Troppo presto`, corretta: `Giusto`, omissione: `Troppo tardi` }[categoria];
        await palco.disegna(STIMOLI.testo(100, 40, testo ?? ``));
        await palco.pausa(800);
      }
      return {
        risposta: r.scelta,
        rt_ms: rt,
        categoria,
        corretta: categoria === `corretta`,
        attesa_misurata_ms: Math.round(comparsa - avviso),
        tocchi_precoci: r.precoci,
        tipo_input: r.tipo,
      };
    });
  }
}

export const compitoB5 = {
  id: `b5`,
  codice: `B5`,
  gruppo: `protocollo`,
  nome: `Preparazione temporale`,
  misura: `Uso del tempo che passa per prepararsi (esplorativo)`,
  versione: `b5-0.4-provvisoria`,
  eta: [6, 17],
  risposta: `tempo`,
  consegna: `Prima senti un suono e compare una crocetta. Poi compare una freccia verso il basso: appena la vedi, tocca il pulsante il più in fretta possibile. Non toccare prima.`,
  campi: () => [
    { id: `attese`, nome: `Attese (ms)`, valore: `1000, 2000, 3000`, origine: [`L`] },
    { id: `perAttesa`, nome: `Prove per attesa in ogni blocco`, valore: 20, origine: [`L`] },
    { id: `blocchi`, nome: `Blocchi`, valore: 2, origine: [`L`] },
    { id: `intervallo`, nome: `Intervallo vuoto tra le prove (ms)`, valore: 2000, origine: [`L`] },
    { id: `tonoHz`, nome: `Tono di avviso (Hz)`, valore: 1500, origine: [`L`] },
    { id: `tonoMs`, nome: `Durata del tono (ms)`, valore: 50, origine: [`L`] },
    { id: `minimo`, nome: `Sotto questo tempo: anticipazione (ms)`, valore: 200, origine: [`L`] },
    { id: `finestra`, nome: `Finestra di risposta (ms)`, valore: 2000, origine: [`L`] },
  ],
  parametri: [
    { nome: `Paradigma`, valore: `tempo di reazione semplice, un pulsante, freccia in basso come bersaglio`, origine: [`L`], nota: `Vallesi et al., 2016, 6–15 anni, computer e barra spaziatrice. Il PDF prevedeva scelta tra due tasti e attese di 600, 1200, 1800 ms` },
    { nome: `Prove`, valore: `120 (40 per attesa) in 2 blocchi da 60`, origine: [`L`] },
    { nome: `Ordine`, valore: `coppie attesa precedente→corrente bilanciate per quanto possibile`, origine: [`C`] },
    { nome: `Avviso`, valore: `tono 1500 Hz di 50 ms; crocetta visibile per tutta l’attesa`, origine: [`L`, `C`] },
    { nome: `Tempi validi`, valore: `200–2000 ms; tocco in attesa o sotto 200 ms = anticipazione`, origine: [`L`, `C`] },
    { nome: `Pratica`, valore: `10 prove (due blocchi a 6–8 anni); l’originale ne usa 3`, origine: [`C`] },
    { nome: `Tocco`, valore: `il ritardo dello schermo si annulla nelle differenze tra attese solo se è costante: da verificare`, origine: [`C`] },
  ],
  mancante: [`Ritardi di tocco e audio da misurare sul tablet.`],
  async esegui(e) {
    let t = e.s.config,
      n = elencoNumeri(t, `attese`),
      r = dosePratica(e.s.etaAnni);
    await e.p.preparaAudio();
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
            nome: `effetto sequenziale all’attesa corta`,
            valore: t.sequenzialeCorta,
            unita: `ms`,
            ruolo: `esplorativo`,
          },
          {
            nome: `effetto dell’attesa corrente (corta − lunga)`,
            valore: t.effettoFP,
            unita: `ms`,
            ruolo: `esplorativo`,
          },
          {
            nome: `effetto sequenziale (dopo lunga − dopo corta)`,
            valore: t.sequenziale,
            unita: `ms`,
            ruolo: `esplorativo`,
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
            nome: `CV TR corretti [D2]`,
            valore: t.cv,
            ruolo: `esplorativo`,
          },
        ],
      }
    );
  },
};
