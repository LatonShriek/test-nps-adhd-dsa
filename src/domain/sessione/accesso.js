// Regole di accesso, senza rete né schermate.
export const RUOLI = ['amministratore', 'esaminatore', 'analista'];
export const puoSomministrare = (ruolo) => ruolo === 'amministratore' || ruolo === 'esaminatore';

export function profiloValido(profilo) {
  return Boolean(profilo && profilo.attivo === true && RUOLI.includes(profilo.ruolo));
}

// Senza rete vale l'ultima verifica riuscita, per un numero limitato di giorni.
export function offlineConsentito(memoria, utenteId, adesso, giorni) {
  if (!memoria || !profiloValido(memoria.profilo)) return false;
  if (utenteId && memoria.id !== utenteId) return false;
  const eta = adesso - memoria.verificatoIl;
  return eta >= 0 && eta <= giorni * 86_400_000;
}
