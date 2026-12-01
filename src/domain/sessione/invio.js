// Che cosa dire all'operatore sull'invio al server. Logica pura.
const conta = (n, uno, tanti) => `${n} ${n === 1 ? uno : tanti}`;

// inAttesa: coppie [deposito, record] non ancora ricevute dal server.
export function riepilogoInvio(inAttesa, { conServer, inLinea }) {
  if (!conServer)
    return { allerta: true, titolo: 'Server non collegato: i dati restano solo su questo tablet.', spiegazione: '' };
  if (!inAttesa.length)
    return { allerta: false, titolo: 'Tutto inviato: non c’è nulla in attesa.', spiegazione: '' };
  const prove = inAttesa.filter(([d]) => d === 'sedute').length;
  const schede = inAttesa.length - prove;
  const quanto = [
    prove && conta(prove, 'prova', 'prove'),
    schede && conta(schede, 'scheda partecipante', 'schede partecipante'),
  ].filter(Boolean).join(' e ');
  const rifiutati = inAttesa.filter(([, r]) => r.erroreInvio);
  const spiegazione = !inLinea
    ? 'Il tablet è senza rete. I dati sono sul tablet: quando torna la rete, con l’app aperta, l’invio parte da solo.'
    : rifiutati.length
      ? 'L’ultimo invio non è riuscito. I dati sono ancora sul tablet: premere «Invia adesso». Se l’errore resta, non cancellare i dati del browser e segnalare il messaggio qui sotto.'
      : 'I dati sono sul tablet. Premere «Invia adesso».';
  return { allerta: true, titolo: `Da inviare: ${quanto}.`, spiegazione };
}

export const statoInvio = (record) =>
  record.inviato ? 'sul server' : record.erroreInvio ? 'non riuscito' : 'da inviare';
