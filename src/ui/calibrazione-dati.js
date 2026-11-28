export const CARTA_CALIBRAZIONE = {
  l: 85.6,
  h: 53.98,
};

export const CHIAVE_CALIBRAZIONE = `nps-calibrazione`;

export const improntaSchermo = () => {
  let e = [screen.width, screen.height].sort((e, t) => t - e);
  return `${e[0]}x${e[1]}@${Math.round(devicePixelRatio * 1e3) / 1e3}`;
};

export const righelloValido = (e) => Number.isFinite(e) && Math.abs(e - 100) <= 1;

export function leggiCalibrazione() {
  try {
    let e = JSON.parse(localStorage.getItem(CHIAVE_CALIBRAZIONE) ?? `null`);
    return e && e.impronta === improntaSchermo() ? e : null;
  } catch {
    return null;
  }
}

export function salvaCalibrazione(e) {
  try {
    localStorage.setItem(CHIAVE_CALIBRAZIONE, JSON.stringify(e));
  } catch {}
}
