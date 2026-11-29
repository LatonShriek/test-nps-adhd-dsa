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
