import { el, schermoSufficiente } from './dom.js';
import { POSIZIONI_BLOCCHI, TAVOLA } from '../domain/corsi-tavola.js';

export const TavolaCorsi = class {
  tolleranzaMm;
  conRicomincio;
  scritte;
  el = el(`div`, {
    class: `tavola`,
  });
  area = el(`div`, {
    class: `area`,
  });
  blocchi;
  msg = el(`div`, {
    class: `msg`,
    'aria-live': `polite`,
  });
  fatto = el(
    `button`,
    {
      class: `fatto`,
    },
    `Fatto`,
  );
  ricomincio = el(
    `button`,
    {
      class: `ricomincio`,
    },
    `Ricomincio`,
  );
  esam = el(
    `button`,
    {
      class: `esam`,
    },
    `Esaminatore (tenere premuto)`,
  );
  scala;
  interrompi = null;
  pulisci = [];
  pxPerMm;
  dimostrazione;
  constructor(
    e,
    t,
    n = 0,
    r = !1,
    i = {
      guarda: `Guardi`,
      via: `Ora tocca a Lei`,
    },
  ) {
    ((this.tolleranzaMm = n),
      (this.conRicomincio = r),
      (this.scritte = i),
      (this.pxPerMm = e),
      (this.dimostrazione = t),
      (this.scala = t ? Math.min(e, innerWidth / TAVOLA.larghezza, innerHeight / (TAVOLA.altezza + 12)) : e));
    let a = this.scala;
    ((this.area.style.width = `${TAVOLA.larghezza * a}px`),
      (this.area.style.height = `${TAVOLA.altezza * a}px`),
      (this.blocchi = POSIZIONI_BLOCCHI.map((e, t) => {
        let n = el(`div`, {
          class: `blocco`,
          'data-blocco': String(t),
        });
        return (
          Object.assign(n.style, {
            left: `${(e.x - TAVOLA.lato / 2) * a}px`,
            top: `${(e.y - TAVOLA.lato / 2) * a}px`,
            width: `${TAVOLA.lato * a}px`,
            height: `${TAVOLA.lato * a}px`,
          }),
          this.area.append(n),
          n
        );
      })));
    let o = el(
      `div`,
      {
        class: `barra`,
      },
      r
        ? el(
            `div`,
            {
              class: `sinistra`,
            },
            this.msg,
            this.ricomincio,
          )
        : this.msg,
      this.fatto,
      this.esam,
    );
    ((this.ricomincio.hidden = !0),
      (o.style.height = `${12 * a}px`),
      this.el.append(this.area, o),
      (this.fatto.hidden = !0));
    let s = 0;
    this.esam.addEventListener(`pointerdown`, () => {
      s = window.setTimeout(() => this.interrompi?.(`pausa dell’esaminatore`), 1200);
    });
    for (let e of [`pointerup`, `pointerleave`, `pointercancel`]) this.esam.addEventListener(e, () => clearTimeout(s));
    (this.el.addEventListener(`contextmenu`, (e) => e.preventDefault()), document.body.append(this.el));
    let c = () => {
        document.hidden && this.interrompi?.(`app uscita dal primo piano`);
      },
      l = () => {
        !this.dimostrazione &&
          !schermoSufficiente(this.pxPerMm) &&
          this.interrompi?.(`schermo ridimensionato o ruotato`);
      };
    (document.addEventListener(`visibilitychange`, c),
      window.addEventListener(`resize`, l),
      this.pulisci.push(
        () => document.removeEventListener(`visibilitychange`, c),
        () => window.removeEventListener(`resize`, l),
      ));
  }
  chiudi() {
    (this.pulisci.forEach((e) => e()), this.el.remove());
  }
  esegui(e, t, n, r = null) {
    return new Promise((i) => {
      let a = {
          risposta: [],
          tocchi: [],
          accensioni: [],
          spegnimenti: [],
          tocchiDurantePresentazione: 0,
          tocchiAnticipati: 0,
          tocchiMultipli: 0,
          segnalazioni: [],
          interrotta: null,
          annullate: [],
        },
        o = `attesa`,
        s = 0,
        c = 0,
        l = 0,
        f = -1,
        p = new Set(),
        m = () => this.blocchi.forEach((e) => e.classList.remove(`acceso`, `toccato`, `segnato`)),
        h = (e) => {
          o !== `chiusa` &&
            ((o = `chiusa`),
            cancelAnimationFrame(s),
            clearTimeout(c),
            m(),
            this.area.removeEventListener(`pointerdown`, g),
            window.removeEventListener(`pointerup`, _),
            window.removeEventListener(`pointercancel`, _),
            (this.fatto.hidden = !0),
            (this.fatto.onclick = null),
            (this.ricomincio.hidden = !0),
            (this.ricomincio.onclick = null),
            (this.interrompi = null),
            (a.interrotta = e),
            (a.accensioni.some((e, n) => Math.abs(e - n * t) > 34) ||
              a.spegnimenti.some((e, r) => Math.abs(e - (r * t + n)) > 34)) &&
              a.segnalazioni.push(`tempi di presentazione fuori tolleranza (oltre 34 ms)`),
            i(a));
        },
        g = (e) => {
          if ((e.preventDefault(), p.add(e.pointerId), o !== `risposta`)) {
            (a.tocchiDurantePresentazione++, o === `presentazione` && a.tocchiAnticipati++);
            return;
          }
          if (p.size > 1) {
            a.tocchiMultipli++;
            return;
          }
          let t = this.area.getBoundingClientRect(),
            n = e.target.closest(`.blocco`),
            r = n ? Number(n.dataset.blocco) : null;
          if (r === null && this.tolleranzaMm > 0) {
            let n = (e.clientX - t.left) / this.scala,
              i = (e.clientY - t.top) / this.scala,
              a = TAVOLA.lato / 2,
              o = POSIZIONI_BLOCCHI.map((e, t) => ({
                i: t,
                d: Math.hypot(Math.max(0, Math.abs(n - e.x) - a), Math.max(0, Math.abs(i - e.y) - a)),
              })).sort((e, t) => e.d - t.d);
            o[0].d <= this.tolleranzaMm && (r = o[0].i);
          }
          if (
            (a.tocchi.push({
              blocco: r,
              t: e.timeStamp - l,
              xMm: (e.clientX - t.left) / this.scala,
              yMm: (e.clientY - t.top) / this.scala,
              tipo: e.pointerType,
            }),
            r === null)
          )
            return;
          (a.risposta.push(r), (this.ricomincio.disabled = !1));
          let i = this.blocchi[r];
          (i.classList.add(`toccato`), setTimeout(() => i.classList.remove(`toccato`), 200));
        },
        _ = (e) => p.delete(e.pointerId);
      (this.area.addEventListener(`pointerdown`, g),
        window.addEventListener(`pointerup`, _),
        window.addEventListener(`pointercancel`, _),
        (this.interrompi = h),
        (this.msg.textContent = this.scritte.guarda));
      let v = -1,
        y = (i) => {
          if (o !== `presentazione`) return;
          v < 0 && (v = i);
          let c = i - v,
            u = Math.floor((c + 8) / t),
            d = u < e.length && c + 8 - u * t < n ? u : -1;
          (d !== f &&
            (f >= 0 && (this.blocchi[e[f]].classList.remove(`acceso`, `segnato`), a.spegnimenti.push(c)),
            d >= 0 &&
              (this.blocchi[e[d]].classList.add(`acceso`, ...(d === r ? [`segnato`] : [])), a.accensioni.push(c)),
            (f = d)),
            a.spegnimenti.length === e.length
              ? ((o = `risposta`),
                (l = i),
                (this.msg.textContent = this.scritte.via),
                this.el.classList.add(`via`),
                (this.fatto.hidden = !1),
                this.conRicomincio &&
                  ((this.ricomincio.hidden = !1),
                  (this.ricomincio.disabled = !0),
                  (this.ricomincio.onclick = (e) => {
                    (a.annullate.push({
                      t: e.timeStamp - l,
                      blocchi: a.risposta,
                    }),
                      (a.risposta = []),
                      (this.ricomincio.disabled = !0),
                      this.blocchi.forEach((e) => e.classList.remove(`toccato`)));
                  })),
                (this.fatto.onclick = () => {
                  (this.el.classList.remove(`via`), h(null));
                }))
              : (s = requestAnimationFrame(y)));
        };
      (this.el.classList.remove(`via`),
        (c = window.setTimeout(() => {
          ((o = `presentazione`), (s = requestAnimationFrame(y)));
        }, 1500)));
    });
  }
  chiedi(e, t, n) {
    return new Promise((r) => {
      let i = el(
        `div`,
        {
          class: `velo`,
        },
        el(
          `div`,
          {
            class: `carta`,
          },
          el(`h2`, {}, e),
          el(`p`, {}, t),
          el(
            `div`,
            {
              class: `azioni`,
            },
            ...n.map((e, t) =>
              el(
                `button`,
                {
                  class: t ? `secondario` : ``,
                  onclick: () => {
                    (i.remove(), r(t));
                  },
                },
                e,
              ),
            ),
          ),
        ),
      );
      this.el.append(i);
    });
  }
};
