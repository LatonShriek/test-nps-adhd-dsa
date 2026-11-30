import { TAVOLA } from '../domain/corsi-tavola.js';

export function el(e, t = {}, ...n) {
  let r = document.createElement(e);
  for (let [e, n] of Object.entries(t))
    e.startsWith(`on`) && typeof n == `function`
      ? r.addEventListener(e.slice(2), n)
      : e === `class`
        ? (r.className = String(n))
        : e in r && typeof n != `string`
          ? (r[e] = n)
          : n !== !1 && n != null && r.setAttribute(e, String(n));
  for (let e of n) e && r.append(e);
  return r;
}

export const radice = () => document.getElementById(`app`);

export function mostra(...e) {
  (radice().replaceChildren(...e.filter(Boolean)), window.scrollTo(0, 0));
}

export const formattaData = (e) =>
  new Date(e).toLocaleString(`it-IT`, {
    dateStyle: `short`,
    timeStyle: `short`,
  });

// Barra in alto con «Indietro»: l'app dice se nella schermata attuale serve (non nella home).
let tornaIndietro = () => null;
export const impostaIndietroInAlto = (f) => (tornaIndietro = f);
const barraInAlto = () => {
  const torna = tornaIndietro();
  return torna && el(`nav`, { class: `in-alto` }, bottone(`← Indietro`, torna, `secondario`));
};

export const schermata = (e, ...t) =>
  mostra(el(`main`, {}, ...[barraInAlto(), el(`h1`, {}, e), ...t].filter(Boolean)));

export const avviso = (e) =>
  el(
    `p`,
    {
      class: `avviso`,
    },
    e,
  );

export const bottone = (e, t, n = ``) =>
  el(
    `button`,
    {
      class: n,
      onclick: t,
    },
    e,
  );

export const campo = (e, t) => el(`label`, {}, el(`span`, {}, e), t);

export const menu = (e) =>
  el(
    `select`,
    {},
    ...e.map(([e, t]) =>
      el(
        `option`,
        {
          value: e,
        },
        t,
      ),
    ),
  );

export const avvisoInPagina = (e) => {
  document.querySelector(`main`)?.prepend(avviso(e));
};

export async function scaricaFile(e, t, n) {
  let r = new Blob([t], {
      type: n,
    }),
    i = window.claude;
  if (i) {
    try {
      let t = await i.use(`downloads`);
      if (!t) throw Error();
      await t.save({
        filename: e,
        data: r,
      });
    } catch {
      avvisoInPagina(`Il file non è stato salvato.`);
    }
    return;
  }
  let a = URL.createObjectURL(r),
    o = el(`a`, {
      href: a,
      download: e,
    });
  (document.body.append(o), o.click(), o.remove(), setTimeout(() => URL.revokeObjectURL(a), 4e3));
}

export const tabella = (e, t) =>
  el(
    `div`,
    {
      class: `scorri`,
    },
    el(
      `table`,
      {},
      el(`tr`, {}, ...e.map((e) => el(`th`, {}, e))),
      ...t.map((e) => el(`tr`, {}, ...e.map((e) => el(`td`, {}, e)))),
    ),
  );

export const schermoSufficiente = (e) =>
  innerWidth + 1 >= TAVOLA.larghezza * e && innerHeight + 1 >= (TAVOLA.altezza + 12) * e;
