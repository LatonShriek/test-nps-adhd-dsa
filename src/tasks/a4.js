import { STIMOLI } from '../ui/stimoli.js';
import { eseguiProva, messaggioEsaminatore } from './svolgimento.js';
import { dueTasti } from '../ui/palco.js';
import { numero } from '../domain/origine.js';
import { aggiornaRitardoStop, generaProveStop, indiciStop } from '../domain/prove/a4.js';

export const disegnaStimoloStop = (e, t) =>
  STIMOLI.freccia(100, 40, e, 1.2) +
  (t
    ? `<rect data-stimolo="stop" x="60" y="12" width="80" height="56" fill="none" stroke="#ffb000" stroke-width="4"/>`
    : ``);

export async function eseguiProveStop(e, t, n, r, i) {
  let a = e.s.config,
    o = e.p;
  for (let [s, c] of n.entries()) {
    let n = c.stop ? i.ssd : null,
      l = await eseguiProva(
        e,
        t,
        r,
        {
          n_prova: s + 1,
          stop: c.stop,
          verso: c.verso,
          ssd_ms: n,
        },
        async () => {
          await o.disegna(STIMOLI.croce());
          let e = o.tasti(
            dueTasti(
              [`sinistra`, `Sinistra`, `<path d="M26 4L8 12l18 8z" fill="#1c2430"/>`],
              [`destra`, `Destra`, `<path d="M14 4l18 8-18 8z" fill="#1c2430"/>`],
            ),
          );
          await o.pausa(numero(a, `fissazione`));
          let t = await o.disegna(disegnaStimoloStop(c.verso, !1)),
            r = e.raccogli(t, numero(a, `finestra`));
          r.catch(() => {});
          let i = null;
          if (n !== null) {
            await o.fino(t, n);
            let e = await o.disegna(disegnaStimoloStop(c.verso, !0));
            (o.tono(o.oraAudio, numero(a, `tonoHz`), numero(a, `tonoMs`)), (i = Math.round(e - t)));
          }
          let s = await r;
          (e.togli(), await o.disegna(``), await o.pausa(numero(a, `intervallo`)));
          let l = c.stop ? s.scelta === null : s.scelta === c.verso;
          return {
            risposta: s.scelta,
            rt_ms: s.rt === null ? null : Math.round(s.rt),
            corretta: l,
            ssd_misurato_ms: i,
            tipo_input: s.tipo,
            tocchi_precoci: s.precoci,
            tocchi_extra: s.extra,
          };
        },
      );
    (c.stop &&
      !r &&
      (i.ssd = aggiornaRitardoStop(
        i.ssd,
        l.risposta === null,
        numero(a, `passo`),
        numero(a, `ssdMin`),
        numero(a, `ssdMax`),
      )),
      r &&
        (await o.disegna(
          STIMOLI.testo(
            100,
            45,
            l.corretta
              ? `Giusto`
              : c.stop
                ? `Dovevi fermarti`
                : l.risposta === null
                  ? `Troppo lento`
                  : `Lato sbagliato`,
          ),
        ),
        await o.pausa(900),
        await o.disegna(``)));
  }
}

// Riscontro a fine blocco: al partecipante un promemoria, all'esaminatore i numeri.
async function riscontroBlocco(seduta, blocco) {
  const t = indiciStop({ ...seduta.s, prove: seduta.s.prove.filter((p) => p.blocco === blocco) });
  const pct = (x) => (x === null ? '—' : `${Math.round(x * 100)}%`);
  await messaggioEsaminatore(
    seduta,
    'Fine della parte',
    'Ricorda: rispondi in fretta, senza aspettare il segnale. Se non riesci a fermarti, va bene.',
    'Esaminatore: vedi i dati',
  );
  await messaggioEsaminatore(
    seduta,
    'Solo per l’esaminatore',
    `TR medio go corretti: ${t.mediaGo === null ? '—' : Math.round(t.mediaGo) + ' ms'} · omissioni go: ${pct(t.omissioni)} · risposte negli stop: ${pct(t.pRisposta)}.`,
    'Avanti',
  );
}

export const compitoA4 = {
  id: `a4`,
  codice: `A4`,
  gruppo: `protocollo`,
  nome: `Stop-signal`,
  misura: `Inibizione di una risposta avviata`,
  versione: `a4-0.2-provvisoria`,
  eta: [6, 17],
  risposta: `tempo`,
  consegna: `Comparirà una freccia. Tocca subito il tasto nella direzione della freccia. Se compare il bordo arancione insieme a un suono, non toccare. Non aspettare il segnale: rispondi in fretta. A volte non riuscirai a fermarti: va bene, continua.`,
  campi: () => [
    {
      id: `praticaGo`,
      nome: `Prove di pratica solo go`,
      valore: 12,
      origine: [`C`],
    },
    {
      id: `blocchi`,
      nome: `Blocchi`,
      valore: 3,
      origine: [`D5`],
    },
    {
      id: `go`,
      nome: `Prove go per blocco`,
      valore: 51,
      origine: [`D5`],
    },
    {
      id: `stopN`,
      nome: `Prove stop per blocco`,
      valore: 17,
      origine: [`D5`],
    },
    {
      id: `ssdIniziale`,
      nome: `SSD iniziale (ms)`,
      valore: 250,
      origine: [`PDF`],
    },
    {
      id: `passo`,
      nome: `Passo SSD (ms)`,
      valore: 50,
      origine: [`PDF`],
    },
    {
      id: `ssdMin`,
      nome: `SSD minimo (ms)`,
      valore: 50,
      origine: [`C`, `D5`],
    },
    {
      id: `ssdMax`,
      nome: `SSD massimo (ms)`,
      valore: 900,
      origine: [`C`, `D5`],
    },
    {
      id: `finestra`,
      nome: `Finestra di risposta (ms)`,
      valore: 1500,
      origine: [`C`, `D5`],
    },
    {
      id: `fissazione`,
      nome: `Fissazione (ms)`,
      valore: 500,
      origine: [`C`],
    },
    {
      id: `intervallo`,
      nome: `Intervallo vuoto (ms)`,
      valore: 500,
      origine: [`C`],
    },
    {
      id: `tonoHz`,
      nome: `Tono di stop (Hz)`,
      valore: 750,
      origine: [`C`],
    },
    {
      id: `tonoMs`,
      nome: `Durata del tono (ms)`,
      valore: 100,
      origine: [`C`],
    },
  ],
  parametri: [
    {
      nome: `Composizione`,
      valore: `3 blocchi da 68: 204 prove, 153 go e 51 stop (PDF: 3×64, 48 stop)`,
      origine: [`D5`],
    },
    {
      nome: `Staircase`,
      valore: `SSD 250 ms; +50 dopo stop riuscito, −50 dopo fallito`,
      origine: [`PDF`],
    },
    {
      nome: `Limiti SSD e finestra`,
      valore: `50–900 ms; finestra 1500 ms: valori da fissare sul testo del consenso e in collaudo`,
      origine: [`C`, `D5`],
    },
    {
      nome: `Segnale di stop`,
      valore: `bordo arancione e tono 750 Hz, 100 ms; il bordo resta fino a fine finestra`,
      origine: [`PDF`, `C`],
      nota: `visivo più sonoro dal PDF; valori scelti`,
    },
    {
      nome: `Pratica`,
      valore: `prima 12 prove solo go (aggiunta proposta, provvisoria), poi 12 go e 6 stop con riscontro, SSD fisso al valore iniziale`,
      origine: [`PDF`, `C`],
    },
    {
      nome: `SSRT`,
      valore: `integrazione; omissioni go sostituite col TR più lungo; n = ⌈p×N⌉`,
      origine: [`PDF`, `L`],
      nota: `Verbruggen e colleghi, consenso (letto in estratti)`,
    },
    {
      nome: `TR inclusi`,
      valore: `SSRT: tutti i go, anche con lato sbagliato; media e CV: solo go corretti; nessun filtro 150–3000 ms`,
      origine: [`D7`],
    },
    {
      nome: `τ ex-gaussiana`,
      valore: `non calcolata; si riporta il coefficiente di variazione`,
      origine: [`D2`],
    },
  ],
  mancante: [`Soglie di esclusione da ricontrollare sul testo integrale del consenso.`],
  async esegui(e) {
    let t = e.s.config;
    await e.p.preparaAudio();
    if (numero(t, 'praticaGo') > 0)
      await eseguiProveStop(e, 'pratica-go', generaProveStop(e.caso, numero(t, 'praticaGo'), 0), true, {
        ssd: numero(t, 'ssdIniziale'),
      });
    (await messaggioEsaminatore(e, 'Ora con il segnale', 'Da adesso a volte compare il bordo arancione con il suono: in quel caso non toccare. Non aspettarlo.', 'Continua'),
      await eseguiProveStop(e, `pratica`, generaProveStop(e.caso, 12, 6), !0, {
        ssd: numero(t, `ssdIniziale`),
      }));
    let n = {
      ssd: numero(t, `ssdIniziale`),
    };
    for (let r = 1; r <= numero(t, `blocchi`); r++)
      (await messaggioEsaminatore(
        e,
        `Parte ${r} di ${t.blocchi}`,
        `Rispondi in fretta alla freccia; fermati solo se compare il segnale. Se a volte non riesci, va bene: continua.`,
        `Inizia`,
      ),
        await eseguiProveStop(e, `blocco-${r}`, generaProveStop(e.caso, numero(t, `go`), numero(t, `stopN`)), !1, n),
        await riscontroBlocco(e, `blocco-${r}`));
  },
  esiti(e) {
    let t = indiciStop(e),
      n = [];
    return (
      t.pRisposta !== null &&
        (t.pRisposta < 0.25 || t.pRisposta > 0.75) &&
        n.push(`p(risposta | stop) fuori da 0,25–0,75`),
      t.omissioni !== null && t.omissioni >= 0.2 && n.push(`omissioni go al 20% o più`),
      t.mediaStopFalliti !== null &&
        t.mediaGoRisposti !== null &&
        t.mediaStopFalliti >= t.mediaGoRisposti &&
        n.push(`TR negli stop falliti non inferiore ai go: SSRT non interpretabile`),
      t.alLimite !== null && t.alLimite > 0.1 && n.push(`SSD spesso ai limiti impostati (oltre il 10% degli stop)`),
      {
        avvisi: n,
        indici: [
          {
            nome: `SSRT (K3)`,
            valore: t.ssrt,
            unita: `ms`,
            ruolo: `primario`,
          },
          {
            nome: `p(risposta | stop)`,
            valore: t.pRisposta,
          },
          {
            nome: `SSD medio`,
            valore: t.ssdMedio,
            unita: `ms`,
          },
          {
            nome: `media TR go corretti`,
            valore: t.mediaGo,
            unita: `ms`,
          },
          {
            nome: `DS TR go corretti`,
            valore: t.dsGo,
            unita: `ms`,
          },
          {
            nome: `CV TR go corretti [D2]`,
            valore: t.cvGo,
            ruolo: `esplorativo`,
          },
          {
            nome: `omissioni go (quota)`,
            valore: t.omissioni,
          },
          {
            nome: `errori di scelta (quota)`,
            valore: t.erroriScelta,
          },
          {
            nome: `media TR stop falliti`,
            valore: t.mediaStopFalliti,
            unita: `ms`,
          },
          {
            nome: `prove go / stop valide`,
            valore: `${t.go}/${t.stop}`,
          },
        ],
      }
    );
  },
};
