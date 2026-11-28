export const ProvaInterrotta = class extends Error {
  motivo;
  constructor(e) {
    (super(e), (this.motivo = e));
  }
};

export const SedutaTerminata = class extends Error {
  constructor() {
    super(`seduta terminata`);
  }
};
