import { or } from './costruzione.js';
import { generatoreCasuale, serie } from '../statistica.js';
import { POSIZIONI_BLOCCHI, TAVOLA } from '../corsi-tavola.js';

export const sr = or(
  `casa pane sole luna mare nave treno ruota porta sedia letto tazza piatto forno libro penna carta palla corda scala torre ponte fiume bosco prato fiore foglia ramo sasso neve vento fuoco mela pera uva noce latte miele riso zaino scarpa guanto sciarpa borsa chiave lampo faro barca remo rete secchio pala chiodo vite martello pinza ago filo bottone pettine sapone spugna vaso quadro specchio tenda tetto muro cancello strada piazza fontana panca campana tamburo flauto bambola trottola aquilone dado moneta busta timbro righello gomma gesso lavagna banco cartella`,
);

export const cr = or(
  `ombrello cuscino coperta camino cassetto armadio mensola candela cesto imbuto pentola mestolo bicchiere forchetta coltello cucchiaio tovaglia grembiule cappello cintura`,
);

export const lr = or(
  `collana anello orologio occhiali valigia tappeto divano poltrona scrivania lampada termometro bilancia ventaglio fischietto binario semaforo galleria collina vulcano isola`,
);

export const ur = [`cane`, `mucca`, `pesce`, `topo`];

export const U = [`zero`, `uno`, `due`, `tre`, `quattro`, `cinque`, `sei`, `sette`, `otto`, `nove`];

export const dr = or(
  `gatto cavallo leone tigre orso lupo volpe rana pecora capra maiale asino gallo oca anatra lepre cervo zebra scimmia foca`,
);

export const fr = or(
  `sedile gradino cartone barattolo tappo coperchio manico cerniera fibbia nastro cordino mattone tegola vetrina sportello maniglia gancio rotella molla tubo`,
);

export const pr = [
  {
    id: `rosso`,
    hex: `#e4572e`,
  },
  {
    id: `blu`,
    hex: `#2f6fed`,
  },
  {
    id: `giallo`,
    hex: `#f2c14e`,
  },
  {
    id: `verde`,
    hex: `#2f9e6e`,
  },
  {
    id: `viola`,
    hex: `#9b5de5`,
  },
  {
    id: `bianco`,
    hex: `#f4f1e8`,
  },
];

export function mr(e, t = 20261128) {
  let n = generatoreCasuale(t),
    r = [],
    i = [0.38, 0.68, 1],
    a = (e, t) => {
      let n = 1 / 0;
      for (let r of [t, [...t].reverse()])
        for (let t = 0; t < 8; t++)
          n = Math.min(
            n,
            e.reduce((e, n, i) => e + (n === r[(i + t) % 8] ? 0 : 1), 0),
          );
      return n;
    },
    o = 4,
    s = 0;
  for (; r.length < e;) {
    let e = serie(8, () => i[Math.floor(n() * 3)]);
    if ((new Set(e).size === 3 && r.every((t) => a(e, t) >= o) && r.push(e), ++s > 2e4 && (o--, (s = 0), o < 2)))
      throw Error(`impossibile generare le forme`);
  }
  return r;
}

export const hr = mr(70);

// Registrazioni in assets (ora sintesi vocale provvisoria); se ne manca una si usa la voce del dispositivo.
export const vr = import.meta.glob('../../assets/audio/parole/*.{wav,mp3}', { eager: true, query: '?inline', import: 'default' });

export const yr = import.meta.glob('../../assets/audio/cifre/*.{wav,mp3}', { eager: true, query: '?inline', import: 'default' });

export const br = [`zero`, `uno`, `due`, `tre`, `quattro`, `cinque`, `sei`, `sette`, `otto`, `nove`];

export const xr = (e) => e.slice(e.lastIndexOf(`/`) + 1).replace(/\.(wav|mp3)$/, ``);

export const Sr = Object.fromEntries([
  ...Object.entries(yr).map(([e, t]) => [br[Number(xr(e))], t]),
  ...Object.entries(vr).map(([e, t]) => [xr(e).replaceAll(`_`, ` `).replace(/^b /, `b_`), t]),
]);

export const Tr = `breve (solo per provare)`;

export const Er = {
  id: `versione`,
  nome: `Versione`,
  valore: `completa`,
  opzioni: [`completa`, Tr],
  origine: [`C`],
};

export const Dr = (e) => e.s.config.versione === Tr;

export const Or = (e) => ({
  id: `materiale`,
  nome: `Materiale`,
  valore: e[0],
  opzioni: e,
  origine: [`C`, `U`],
});

export const kr = 0.62;

export const Ar = (TAVOLA.larghezza - TAVOLA.larghezza * kr) / 2;

export const jr = 1;

export const Mr = POSIZIONI_BLOCCHI.map((e) => ({
  x: Ar + e.x * kr,
  y: jr + e.y * kr,
  lato: TAVOLA.lato * kr,
}));
