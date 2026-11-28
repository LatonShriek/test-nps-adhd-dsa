import { el } from '../dom.js';

// Metodi aggiunti a Palco (vedi ../palco.js).
export const metodiTasti = {
  tasti(e) {
    let t = e.map((e) => {
      let t = el(`button`, {
        class: `tasto`,
        'data-id': e.id,
        'aria-label': e.etichetta,
      });
      ((t.innerHTML =
        (e.disegno ? `<svg viewBox="0 0 40 24" aria-hidden="true">${e.disegno}</svg>` : ``) + `<span></span>`),
        (t.querySelector(`span`).textContent = e.classe === `zona` ? `` : e.etichetta),
        e.classe && t.classList.add(e.classe));
      let n = this.scala;
      return (
        Object.assign(t.style, {
          left: `${e.x * n}px`,
          top: `${e.y * n}px`,
          width: `${e.l * n}px`,
          height: `${e.a * n}px`,
        }),
        t
      );
    });
    this.strato.replaceChildren(...t);
    let n = -1,
      r = 0,
      i = 0,
      a = null,
      o = null,
      s = 0,
      c = -1,
      l = (e, s, c) => {
        n < 0 || s < n
          ? r++
          : a
            ? i++
            : ((a = {
                scelta: e,
                rt: s - n,
                tipo: c,
                precoci: 0,
                extra: 0,
              }),
              t.find((t) => t.dataset.id === e)?.classList.add(`premuto`),
              o?.(a));
      };
    t.forEach((e) =>
      e.addEventListener(`pointerdown`, (t) => {
        (t.preventDefault(), this.modo !== `sensore` && l(e.dataset.id, t.timeStamp, t.pointerType));
      }),
    );
    let u = (t) => {
        if (t.repeat) return;
        if (this.modo === `sensore`) {
          (t.key === ` ` || t.key === `Enter`) && c >= 0 && (t.preventDefault(), l(e[c].id, t.timeStamp, `sensore`));
          return;
        }
        let n = Number(t.key) - 1;
        e[n] && l(e[n].id, t.timeStamp, `tastiera`);
      },
      d = () => {
        this.modo === `sensore` && c >= 0 && l(e[c].id, performance.now(), `sensore`);
      };
    (window.addEventListener(`keydown`, u), this.area.addEventListener(`pointerdown`, d));
    let f = () => {
      (clearInterval(s),
        window.removeEventListener(`keydown`, u),
        this.area.removeEventListener(`pointerdown`, d),
        this.ascolti.delete(f));
    };
    return (
      this.ascolti.add(f),
      {
        raccogli: async (e, l) => {
          if (((n = e), this.modo === `sensore`)) {
            let e = () => {
              ((c = (c + 1) % t.length), t.forEach((e, t) => e.classList.toggle(`scansione`, t === c)));
            };
            (e(), (s = window.setInterval(e, this.scansioneMs)));
          }
          return {
            ...(a ??
              (await this.attesa((t) => {
                o = t;
                let n =
                  l === null
                    ? 0
                    : window.setTimeout(
                        () =>
                          t({
                            scelta: null,
                            rt: null,
                            tipo: ``,
                            precoci: 0,
                            extra: 0,
                          }),
                        Math.max(0, e + l - performance.now()),
                      );
                return () => {
                  (clearTimeout(n), (o = null));
                };
              }))),
            precoci: r,
            extra: i,
          };
        },
        stato: () => ({
          precoci: r,
          extra: i,
          data: a,
        }),
        togli: () => {
          (f(), this.strato.replaceChildren());
        },
      }
    );
  },
};
