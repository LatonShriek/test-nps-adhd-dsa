import { messaggioEsaminatore } from '../tasks/svolgimento.js';

export const ti = (e) =>
  messaggioEsaminatore(e, `Ora la prova`, `Da adesso non dire se la risposta è giusta.`, `Inizia`);
