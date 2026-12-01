// Piani di batteria di un operatore, sul tablet. Contengono solo codici e stato dei compiti.
// Non vanno al server: lì arriva, dentro ogni prova, la sua posizione nella batteria.
export function creaBatterie(deposito, operatoreId) {
  const chiave = `nps-batterie:${operatoreId}`;
  const tutte = () => {
    try {
      return JSON.parse(deposito.getItem(chiave) ?? '[]');
    } catch {
      return [];
    }
  };
  return {
    tutte,
    leggi: (id) => tutte().find((b) => b.id === id) ?? null,
    // Se il tablet non permette di salvare lancia un errore: chi chiama deve avvisare.
    salva(batteria) {
      deposito.setItem(chiave, JSON.stringify([...tutte().filter((b) => b.id !== batteria.id), batteria]));
    },
  };
}

// Prove libere: i piani restano solo finché l'app è aperta.
export function depositoInMemoria() {
  const valori = new Map();
  return { getItem: (k) => valori.get(k) ?? null, setItem: (k, v) => valori.set(k, v) };
}
