import { el } from '../dom.js';

// Metodi aggiunti a Palco (vedi ../palco.js).
export const metodiTastierino = {
  tastierino(e, promemoria = ``) {
    return this.attesa((t) => {
      let n = ``,
        r = 0,
        i = !1,
        a = !1,
        o = el(
          `output`,
          {
            class: `cifre`,
            'aria-live': `polite`,
          },
          ``,
        ),
        s = (e) => {
          (p.remove(),
            t({
              azione: e,
              cifre: e === `conferma` ? n : ``,
              cancellazioni: r,
              autocorrezione: i,
              anticipo: a,
            }));
        },
        c = (e, t) => {
          let n = el(
            `button`,
            {
              class: `secondario`,
              'aria-pressed': `false`,
              onclick: () => {
                let r = n.getAttribute(`aria-pressed`) !== `true`;
                (t(r), n.setAttribute(`aria-pressed`, String(r)), (n.textContent = r ? `✓ ${e}` : e));
              },
            },
            e,
          );
          return n;
        },
        l = c(`Si è corretto`, (e) => {
          i = e;
        }),
        u = c(`Ha iniziato prima`, (e) => {
          a = e;
        }),
        d = el(
          `button`,
          {
            onclick: () => s(`conferma`),
          },
          `Conferma`,
        );
      d.disabled = !0;
      let f = () => {
          ((o.textContent = [...n].join(` `)), (d.disabled = !n));
        },
        p = el(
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
            promemoria &&
              el(`p`, { class: `promemoria-cifre` }, `Sequenza ascoltata: ${promemoria}`),
            o,
            el(
              `div`,
              {
                class: `tastierino`,
              },
              ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((e) =>
                el(
                  `button`,
                  {
                    class: `secondario`,
                    onclick: () => {
                      n.length < 12 && ((n += e), f());
                    },
                  },
                  String(e),
                ),
              ),
            ),
            el(
              `div`,
              {
                class: `azioni`,
              },
              d,
              el(
                `button`,
                {
                  class: `secondario`,
                  onclick: () => {
                    n && ((n = n.slice(0, -1)), r++, f());
                  },
                },
                `Cancella ultima`,
              ),
              l,
              u,
              el(
                `button`,
                {
                  class: `secondario`,
                  onclick: () => s(`nessuna`),
                },
                `Nessuna risposta`,
              ),
              el(
                `button`,
                {
                  class: `secondario`,
                  onclick: () => s(`disturbo`),
                },
                `Disturbo: riproponi`,
              ),
            ),
          ),
        );
      return (this.el.append(p), () => p.remove());
    });
  },
};
