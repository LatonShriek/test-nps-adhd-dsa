import { Mr, Sr, hr, pr } from '../domain/memoria/materiale.js';
import { dataUrlInBuffer } from '../domain/prove/a1.js';
import { STIMOLI } from '../ui/stimoli.js';

export const gr = (e, t, n, r, i = `#f4f1e8`) =>
  `<polygon data-forma="${e}" points="${hr[e]
    .map((e, i) => {
      let a = -Math.PI / 2 + (i * Math.PI) / 4;
      return `${(t + r * e * Math.cos(a)).toFixed(2)},${(n + r * e * Math.sin(a)).toFixed(2)}`;
    })
    .join(` `)}" fill="${i}" stroke="${i}" stroke-width="0.8" stroke-linejoin="round"/>`;

export function _r(e, t, n, r) {
  let i = pr[[0, 1, 2, 3][e]].hex,
    a = `data-simbolo="${e}"`;
  return e === 0
    ? `<circle ${a} cx="${t}" cy="${n}" r="${r * 0.85}" fill="${i}"/>`
    : e === 1
      ? `<polygon ${a} points="${t},${n - r} ${t + r},${n + r * 0.75} ${t - r},${n + r * 0.75}" fill="${i}"/>`
      : e === 2
        ? `<path ${a} d="M${t - r} ${n}h${2 * r}M${t} ${n - r}v${2 * r}" stroke="${i}" stroke-width="${r * 0.55}" fill="none"/>`
        : `<polygon ${a} points="${t},${n - r} ${t + r * 0.75},${n} ${t},${n + r} ${t - r * 0.75},${n}" fill="${i}"/>`;
}

export const Cr = () =>
  new Promise((e) => {
    let t = () => speechSynthesis.getVoices().filter((e) => e.lang.toLowerCase().startsWith(`it`));
    if (t().length) return e(t());
    let n = () => {
        (clearTimeout(r), speechSynthesis.removeEventListener(`voiceschanged`, n), e(t()));
      },
      r = setTimeout(n, 2500);
    speechSynthesis.addEventListener(`voiceschanged`, n);
  });

export async function wr(e, t) {
  let n = import.meta.env.DEV && window.__voceFinta;
  if (n)
    return {
      descrizione: {
        voce: `finta (prova automatica)`,
      },
      async di(t, r = `prima`) {
        let i = performance.now();
        return (
          n.dette.push({
            testo: t,
            timbro: r,
          }),
          await e.pausa(30),
          {
            inizio: i,
            fine: performance.now(),
            fonte: `prova`,
          }
        );
      },
    };
  let r = (e, t) => (t === `seconda` ? `b_${e}` : e);
  if (t.every((e) => Sr[r(e.testo, e.timbro)])) {
    let n = await e.preparaAudio(),
      i = new Map();
    for (let e of t) {
      let t = r(e.testo, e.timbro);
      i.has(t) || i.set(t, await n.decodeAudioData(dataUrlInBuffer(Sr[t])));
    }
    return {
      descrizione: {
        voce: `sintetica provvisoria preregistrata (Kokoro: if_sara e im_nicola)`,
      },
      async di(t, n = `prima`) {
        let a = performance.now();
        return (
          await e.suonaSerie([i.get(r(t, n))], 0),
          {
            inizio: a,
            fine: performance.now(),
            fonte: `file sintetico`,
          }
        );
      },
    };
  }
  if (!(`speechSynthesis` in window))
    throw Error(`questo dispositivo non ha una voce sintetica e mancano le registrazioni`);
  let i = await Cr();
  if (!i.length)
    throw Error(
      `nessuna voce italiana sul dispositivo: installare una voce italiana nelle impostazioni, o fornire le registrazioni`,
    );
  let a = i.find((e) => e.localService) ?? i[0],
    o = i.find((e) => e.name !== a.name && e.localService);
  return {
    descrizione: {
      voce: `sintetica provvisoria`,
      nome_prima: a.name,
      nome_seconda: o?.name ?? `${a.name} con tono più alto`,
      locale: a.localService,
    },
    di(t, n = `prima`) {
      let r = new SpeechSynthesisUtterance(t);
      ((r.lang = `it-IT`),
        (r.voice = n === `seconda` && o ? o : a),
        (r.pitch = n === `seconda` ? 1.8 : 1),
        (r.rate = 0.95));
      let i = 0;
      return e.attendi((e, t) => {
        let n = !1,
          a = () => {
            n ||
              ((n = !0),
              clearTimeout(o),
              e({
                inizio: i || performance.now(),
                fine: performance.now(),
                fonte: `sintetica`,
              }));
          };
        ((r.onstart = () => {
          i = performance.now();
        }),
          (r.onend = a),
          (r.onerror = (e) => {
            n ||
              e.error === `interrupted` ||
              e.error === `canceled` ||
              ((n = !0), clearTimeout(o), t(Error(`voce sintetica: ${e.error}`)));
          }));
        let o = setTimeout(() => {
          if (i) return a();
          ((n = !0),
            speechSynthesis.cancel(),
            t(Error(`la voce sintetica non è partita: controllare volume e voce italiana del dispositivo`)));
        }, 6e3);
        return (
          (i = 0),
          (speechSynthesis.speaking || speechSynthesis.pending) && speechSynthesis.cancel(),
          speechSynthesis.speak(r),
          () => {
            ((n = !0), clearTimeout(o), speechSynthesis.cancel());
          }
        );
      });
    },
  };
}

export function Nr(e = []) {
  return Mr.map((t, n) => {
    let r = e.find((e) => e.i === n);
    return `<rect data-quadrato="${n}"${r ? ` data-acceso="1"` : ``}${r?.colore ? ` data-colore="${r.colore}"` : ``} x="${t.x - t.lato / 2}" y="${t.y - t.lato / 2}" width="${t.lato}" height="${t.lato}" rx="2" fill="${r ? (r.dentro ? `#6f87a6` : (r.colore ?? `#ffd23f`)) : `#6f87a6`}"${r && !r.dentro ? ` stroke="#fff" stroke-width="1"` : ``}/>${r?.dentro ? r.dentro(t.x, t.y, t.lato * 0.42) : ``}`;
  }).join(``);
}

export const Pr = (e, t = 40, n = 9) => STIMOLI.testo(100, t, e, n);

export const Fr = () => Pr(`Ascolta`, 40, 11);
