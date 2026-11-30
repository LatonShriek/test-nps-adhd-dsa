import { el } from '../dom.js';
import { SedutaTerminata } from '../interruzioni.js';

// Metodi aggiunti a Palco (vedi ../palco.js).
export const metodiFinestre = {
  chiedi(e, t, n) {
    if (this.terminata) return Promise.reject(new SedutaTerminata());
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
                    (i.remove(), (this.pendente = null), r(t));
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
  },

  trascrivi(e, t) {
    return new Promise((n) => {
      let r = el(`input`, {
          type: `text`,
          autocomplete: `off`,
          autocapitalize: `characters`,
          spellcheck: `false`,
          'aria-label': e,
        }),
        i = el(
          `div`,
          {
            class: `velo alto`,
          },
          el(
            `div`,
            {
              class: `carta`,
            },
            el(`h2`, {}, e),
            el(`p`, {}, t),
            r,
            el(
              `div`,
              {
                class: `azioni`,
              },
              el(
                `button`,
                {
                  onclick: () => {
                    (i.remove(), n(r.value));
                  },
                },
                `Registra`,
              ),
            ),
          ),
        );
      (this.el.append(i), r.focus());
    });
  },
};
