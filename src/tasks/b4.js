import {
  CAMPI_AUDIO,
  accuratezza,
  accuratezzaIrregolare,
  generaProveDurata,
  sequenzaSuoni,
} from '../domain/prove/b4.js';
import { numero, proveValide } from '../domain/origine.js';
import { eseguiProva, messaggioEsaminatore } from './svolgimento.js';
import { dueTasti } from '../ui/palco.js';
import { STIMOLI } from '../ui/stimoli.js';
import { differenza, elencoNumeri } from '../domain/statistica.js';

export const ICONA_ASCOLTO = `<g fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"><path d="M92 48c-8-22 22-32 24-12 1 10-10 10-10 20 0 8-12 8-12 0"/><path d="M99 36c2-8 12-5 9 2"/></g>`;

export const ICONA_PIU = `<g fill="#1c2430"><rect x="4" y="9" width="32" height="6"/></g>`;

export const ICONA_MENO = `<g fill="#1c2430"><rect x="14" y="9" width="12" height="6"/></g>`;

export async function provaAscolto(e, t, n, r, i, a) {
  let o = e.s.config,
    s = sequenzaSuoni(e.caso, a, t, numero(o, `irrMin`), numero(o, `irrMax`), numero(o, `base`), numero(o, `hz`));
  return await eseguiProva(
    e,
    n,
    r,
    {
      n_prova: i + 1,
      contesto: a.regolare ? `regolare` : `irregolare`,
      livello: a.livello,
      segno: a.segno,
      suoni_ms: s.map((e) => e.t).join(` `),
      frequenze_hz: s.map((e) => e.hz).join(` `),
    },
    async () => {
      await e.p.disegna(ICONA_ASCOLTO);
      let n = await e.p.preparaAudio(),
        i = e.p.tasti(
          t === `durata`
            ? dueTasti([`piu`, `Più lungo`, ICONA_PIU], [`meno`, `Più corto`, ICONA_MENO])
            : dueTasti(
                [`piu`, `Più acuto`, `<path d="M20 3l10 12h-7v7h-6v-7h-7z" fill="#1c2430"/>`],
                [`meno`, `Più grave`, `<path d="M20 22l10-12h-7V3h-6v7h-7z" fill="#1c2430"/>`],
              ),
        ),
        c = n.currentTime + 0.5,
        l = performance.now() - n.currentTime * 1e3;
      for (let t of s) e.p.tono(c + t.t / 1e3, t.hz, numero(o, `durata`));
      let u = l + (c + s.at(-1).t / 1e3) * 1e3,
        d = await i.raccogli(u, null);
      i.togli();
      let f = d.scelta === (a.segno > 0 ? `piu` : `meno`);
      return (
        await e.p.disegna(r ? STIMOLI.testo(100, 40, f ? `Giusto` : `Non era così`) : ``),
        await e.p.pausa(r ? 1e3 : numero(o, `intervallo`)),
        {
          risposta: d.scelta,
          corretta: f,
          rt_ms: Math.round(d.rt),
          tocchi_precoci: d.precoci,
          tipo_input: d.tipo,
          latenza_audio_ms: Math.round(((n.baseLatency ?? 0) + (n.outputLatency ?? 0)) * 1e3),
        }
      );
    },
  );
}

export async function controlloCuffie(e) {
  for (await e.p.preparaAudio(); ;) {
    await messaggioEsaminatore(
      e,
      `Controllo delle cuffie · esaminatore`,
      `Indossare le cuffie. Dopo il tocco si sentono tre bip. Il controllo non sostituisce lo screening dell’udito.`,
      `Fai sentire i bip`,
    );
    for (let t = 0; t < 3; t++)
      e.p.tono(e.p.oraAudio + 0.3 + t * 0.5, numero(e.s.config, `hz`), numero(e.s.config, `durata`));
    if ((await e.p.pausa(1800), !(await e.p.chiedi(`Esaminatore`, `Ha sentito bene i tre bip?`, [`Sì`, `No, ripeti`]))))
      return;
  }
}

export function creaCompitoAscolto(e) {
  let t = e === `durata`;
  return {
    id: t ? `b4` : `b4c`,
    codice: t ? `B4` : `B4c`,
    gruppo: `protocollo`,
    nome: t ? `Quale intervallo dura di più?` : `Quale suono è più acuto? (controllo)`,
    misura: t ? `Giudizio di durata con e senza battito` : `Controllo non temporale`,
    versione: `${t ? `b4` : `b4c`}-0.2-provvisoria`,
    eta: [6, 17],
    risposta: `tempo`,
    consegna: t
      ? `Sentirai cinque bip, poi altri tre che segnano due pause. La seconda pausa è più lunga o più corta della prima? Tocca «Più lungo» o «Più corto».`
      : `Sentirai cinque bip, poi altri due. Il secondo è più acuto o più grave del primo? Tocca «Più acuto» o «Più grave».`,
    campi: () => [
      ...CAMPI_AUDIO,
      t
        ? {
            id: `livelli`,
            nome: `Differenze δ (%)`,
            valore: `8, 16, 24`,
            origine: [`PDF`],
          }
        : {
            id: `livelli`,
            nome: `Differenze di altezza (centesimi di semitono)`,
            valore: `25, 50, 100`,
            origine: [`C`],
          },
      {
        id: `perCella`,
        nome: t ? `Prove per contesto e livello` : `Prove per livello`,
        valore: 10,
        origine: t ? [`PDF`] : [`D10`],
      },
    ],
    parametri: t
      ? [
          {
            nome: `Contesto`,
            valore: `5 bip di 30 ms a 1000 Hz; regolare 500 ms o irregolare 350–650 ms (uniforme, estratto a ogni intervallo)`,
            origine: [`PDF`, `C`],
          },
          {
            nome: `Pausa tra contesto e confronto`,
            valore: `segue la regola del contesto`,
            origine: [`C`],
            nota: `il PDF dice solo «subito dopo»`,
          },
          {
            nome: `Misura degli intervalli`,
            valore: `da attacco ad attacco; rampe di 5 ms; orologio Web Audio`,
            origine: [`PDF`, `C`],
          },
          {
            nome: `Confronto`,
            valore: `primo 500 ms; secondo ±8, 16, 24%; metà in più e metà in meno`,
            origine: [`PDF`, `C`],
          },
          {
            nome: `Prove`,
            valore: `60 (2×3×10) in ordine casuale; pratica 6, o 10 a 6–8 anni`,
            origine: [`PDF`],
          },
          {
            nome: `6–8 anni`,
            valore: `il PDF chiede δ più grandi ma non li indica: restano 8, 16, 24 finché non sono fissati`,
            origine: [`PDF`],
          },
        ]
      : [
          {
            nome: `Struttura`,
            valore: `stesso contesto irregolare e tasti di B4; due suoni a 500 ms`,
            origine: [`PDF`, `D10`, `C`],
          },
          {
            nome: `Prove`,
            valore: `30 (3 livelli × 10), metà più acute (PDF: 24)`,
            origine: [`D10`],
          },
          {
            nome: `Livelli di altezza`,
            valore: `25, 50, 100 centesimi: SEGNAPOSTO senza fonte, da calibrare per circa 75% corrette nei controlli`,
            origine: [`C`],
          },
          {
            nome: `Bip di 30 ms`,
            valore: `uguali a B4; la discriminabilità dell’altezza va provata`,
            origine: [`PDF`, `C`],
          },
        ],
    mancante: t
      ? [
          `Livelli δ per 6–8 anni.`,
          `Verifica con registrazione dell’uscita in cuffia.`,
          `Volume e modello di cuffie da fissare.`,
        ]
      : [
          `Livelli di altezza documentati o calibrati.`,
          `I tasti di B4 e B4c hanno la stessa posizione, ma etichette e simboli diversi (barra lunga o corta; freccia su o giù): scelta provvisoria, il PDF chiede gli stessi tasti.`,
        ],
    async esegui(n) {
      let r = n.s.config,
        i = elencoNumeri(r, `livelli`),
        a = t ? [!0, !1] : [!1];
      await controlloCuffie(n);
      let o = n.s.etaAnni <= 8 && t ? 10 : 6,
        s = generaProveDurata(n.caso, a, [Math.max(...i)], Math.ceil(o / a.length)).slice(0, o);
      for (let [t, r] of s.entries()) await provaAscolto(n, e, `pratica`, !0, t, r);
      await messaggioEsaminatore(n, `Ora la prova`, `Da adesso non verrà detto se la risposta è giusta.`, `Inizia`);
      let c = generaProveDurata(n.caso, a, i, numero(r, `perCella`));
      for (let [t, r] of c.entries())
        (t &&
          t % 30 == 0 &&
          (await messaggioEsaminatore(n, `Piccola pausa`, `Quando sei pronto, continuiamo.`, `Continua`)),
          await provaAscolto(n, e, `prova`, !1, t, r));
    },
    esiti(e) {
      let n = elencoNumeri(e.config, `livelli`),
        r = [],
        i = accuratezza(e, (e) => e.livello === Math.max(...n)),
        a = accuratezza(e, (e) => e.livello === Math.min(...n));
      (i !== null && i <= 0.55 && r.push(`al livello massimo non oltre il 55%: possibile mancata comprensione`),
        t &&
          e.etaAnni <= 8 &&
          String(e.config.livelli).replace(/\s/g, ``) === `8,16,24` &&
          r.push(`6–8 anni con i δ standard: i livelli maggiori previsti non sono ancora fissati`),
        proveValide(e).some((e) => Number(e.tocchi_precoci) > 0) && r.push(`tocchi prima della fine dei suoni`));
      let o = accuratezza(e, (e) => e.contesto === `regolare`),
        s = accuratezzaIrregolare(e);
      return {
        avvisi: r,
        indici: [
          ...(t
            ? [
                {
                  nome: `accuratezza, contesto regolare`,
                  valore: o,
                },
                {
                  nome: `accuratezza, contesto irregolare`,
                  valore: s,
                },
                {
                  nome: `vantaggio del battito`,
                  valore: differenza(o, s),
                  ruolo: `primario`,
                },
              ]
            : [
                {
                  nome: `accuratezza`,
                  valore: accuratezza(e, () => !0),
                  ruolo: `primario`,
                },
              ]),
          {
            nome: `pendenza: accuratezza δ massimo − minimo`,
            valore: differenza(i, a),
          },
        ],
      };
    },
  };
}

export const compitoB4 = creaCompitoAscolto(`durata`);

export const compitoB4c = creaCompitoAscolto(`altezza`);
