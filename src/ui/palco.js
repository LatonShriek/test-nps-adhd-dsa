import { el, schermoSufficiente } from './dom.js';
import { TAVOLA } from '../domain/corsi-tavola.js';
import { metodiTasti } from './palco/tasti.js';
import { metodiFinestre } from './palco/finestre.js';
import { metodiTastierino } from './palco/tastierino.js';
import { metodiAudio } from './palco/audio.js';
import { ProvaInterrotta, SedutaTerminata } from './interruzioni.js';

export const dueTasti = (e, t) => [
  {
    id: e[0],
    etichetta: e[1],
    disegno: e[2],
    x: 8,
    y: 80,
    l: 70,
    a: 36,
  },
  {
    id: t[0],
    etichetta: t[1],
    disegno: t[2],
    x: 122,
    y: 80,
    l: 70,
    a: 36,
  },
];

export const unTasto = (e, t) => [
  {
    id: e,
    etichetta: t,
    x: 60,
    y: 82,
    l: 80,
    a: 34,
  },
];

export const Palco = class {
  modo;
  scansioneMs;
  el = el(`div`, {
    class: `tavola`,
  });
  area = el(`div`, {
    class: `area palco`,
  });
  svg = document.createElementNS(`http://www.w3.org/2000/svg`, `svg`);
  strato = el(`div`, {
    class: `tasti`,
  });
  msg = el(`div`, {
    class: `msg`,
    'aria-live': `polite`,
  });
  scala;
  misureReali;
  abort = new Set();
  pendente = null;
  inProva = false;
  terminata = false;
  sospeso = null; // promessa aperta finché si decide se tornare indietro
  liberaSospensione = null;
  tavola = null; // tavola propria di un compito (A2)
  pulisci = [];
  audio = null;
  ascolti = new Set();
  fotogramma = 1e3 / 60;
  salti = 0;
  constructor(e, t = `tocco`, n = 1500, r = null) {
    ((this.modo = t),
      (this.scansioneMs = n),
      (this.misureReali = e !== null && schermoSufficiente(e)),
      (this.scala = this.misureReali
        ? e
        : Math.min(innerWidth / TAVOLA.larghezza, innerHeight / (TAVOLA.altezza + 12))),
      r && (this.fotogramma = 1e3 / r));
    let i = this.scala;
    (Object.assign(this.area.style, {
      width: `${TAVOLA.larghezza * i}px`,
      height: `${TAVOLA.altezza * i}px`,
    }),
      this.svg.setAttribute(`viewBox`, `0 0 ${TAVOLA.larghezza} ${TAVOLA.altezza}`),
      this.area.append(this.svg, this.strato));
    let a = el(
      `div`,
      {
        class: `barra`,
      },
      this.msg,
    );
    ((a.style.height = `${12 * i}px`), this.el.append(this.area, a));
    (this.el.addEventListener(`contextmenu`, (e) => e.preventDefault()), document.body.append(this.el));
    let s = () => {
        document.hidden && this.interrompi(`app uscita dal primo piano`);
      },
      c = () => {
        this.misureReali && !schermoSufficiente(this.scala) && this.interrompi(`schermo ridimensionato o ruotato`);
      };
    (document.addEventListener(`visibilitychange`, s),
      window.addEventListener(`resize`, c),
      this.pulisci.push(
        () => document.removeEventListener(`visibilitychange`, s),
        () => window.removeEventListener(`resize`, c),
      ));
  }
  chiudi() {
    (this.pulisci.forEach((e) => e()), this.togliTasti(), this.el.remove(), this.audio?.close());
  }
  interrompi(e) {
    this.abort.size ? [...this.abort].forEach((t) => t(e)) : (this.pendente = e);
  }
  sospendi() {
    this.sospeso = new Promise((fatto) => (this.liberaSospensione = fatto));
  }
  riprendi() {
    this.liberaSospensione?.();
    this.sospeso = this.liberaSospensione = null;
  }
  // Chiude le attese in corso e rifiuta le successive: usata quando si esce da un compito.
  termina() {
    this.terminata = true;
    this.riprendi();
    [...this.abort].forEach((f) => f(`uscita`));
  }
  attesa(e) {
    return new Promise((t, n) => {
      if (this.terminata) return n(new SedutaTerminata());
      if (this.pendente) {
        let e = this.pendente;
        ((this.pendente = null), n(new ProvaInterrotta(e)));
        return;
      }
      let r = !1,
        i = () => {},
        a = (e) => {
          r || ((r = !0), this.abort.delete(a), i(), n(this.terminata ? new SedutaTerminata() : new ProvaInterrotta(e)));
        };
      (this.abort.add(a),
        (i = e((e) => {
          r || ((r = !0), this.abort.delete(a), t(e));
        })));
    });
  }
  attendi(e) {
    let t = null;
    return this.attesa((n) =>
      e(n, (e) => {
        ((t = e), n(null));
      }),
    ).then((e) => {
      if (t) throw t;
      return e;
    });
  }
  messaggio(e) {
    this.msg.textContent = e;
  }
  disegna(e) {
    return this.attesa((t) => {
      let n = requestAnimationFrame((n) => {
        ((this.svg.innerHTML = e), t(n));
      });
      return () => cancelAnimationFrame(n);
    });
  }
  fino(e, t) {
    return this.attesa((n) => {
      let r = 0,
        i = (a) => {
          r =
            a - e >= t - this.fotogramma * 1.5
              ? requestAnimationFrame((r) => {
                  (r - e > t + this.fotogramma * 1.5 && this.salti++, n(r));
                })
              : requestAnimationFrame(i);
        };
      return t <= this.fotogramma * 0.5
        ? (n(e), () => {})
        : ((r = requestAnimationFrame(i)), () => cancelAnimationFrame(r));
    });
  }
  pausa(e) {
    return this.attesa((t) => {
      let n = setTimeout(() => t(), e);
      return () => clearTimeout(n);
    });
  }
  async lampo(e, t, n) {
    let r = await this.disegna(e);
    for (let n = 1; n < t; n++) await this.disegna(e);
    return {
      inizio: r,
      durata: (await this.disegna(n)) - r,
    };
  }

  togliTasti() {
    ([...this.ascolti].forEach((e) => e()), this.strato.replaceChildren());
  }
  get inAscolto() {
    return this.ascolti.size;
  }

  async prova(e, t) {
    this.inProva = true;
    try {
      return await this.ripetiFinoAValida(e, t);
    } finally {
      this.inProva = false;
    }
  }

  async ripetiFinoAValida(e, t) {
    for (let n = !1; ; n = !0) {
      await this.sospeso;
      if (this.terminata) throw new SedutaTerminata();
      (this.abort.clear(), (this.pendente = null));
      try {
        return await e(n);
      } catch (e) {
        if ((this.togliTasti(), (this.svg.innerHTML = ``), this.messaggio(``), !(e instanceof ProvaInterrotta)))
          throw e;
        if (
          (await t(e.motivo),
          await this.chiedi(`Pausa · esaminatore`, `Motivo: ${e.motivo}. La prova è annullata e sarà ripetuta.`, [
            `Continua la prova`,
            `Esci e torna indietro`,
          ]))
        )
          throw new SedutaTerminata();
      }
    }
  }
};

// defineProperties conserva anche i getter (oraAudio).
for (const gruppo of [metodiTasti, metodiFinestre, metodiTastierino, metodiAudio])
  Object.defineProperties(Palco.prototype, Object.getOwnPropertyDescriptors(gruppo));
