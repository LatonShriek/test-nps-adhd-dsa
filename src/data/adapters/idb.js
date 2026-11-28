// Archivio sul tablet. Contratto comune agli adattatori: salva(deposito, record), leggi(deposito, id),
// tutti(deposito), elimina(deposito, id).
export const DEPOSITI = ['sedute', 'partecipanti'];

export async function apriIdb(nome = 'test-nps-adhd-dsa') {
  const db = await new Promise((ok, ko) => {
    const r = indexedDB.open(nome, 1);
    r.onupgradeneeded = () => DEPOSITI.forEach((d) => r.result.createObjectStore(d, { keyPath: 'id' }));
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ko(r.error);
  });
  const transazione = (deposito, modo, azione) =>
    new Promise((ok, ko) => {
      const t = db.transaction(deposito, modo);
      const richiesta = azione(t.objectStore(deposito));
      t.oncomplete = () => ok(richiesta.result);
      t.onerror = () => ko(t.error);
      t.onabort = () => ko(t.error);
    });
  return {
    persistente: true,
    salva: async (d, record) => void (await transazione(d, 'readwrite', (s) => s.put(record))),
    leggi: async (d, id) => (await transazione(d, 'readonly', (s) => s.get(id))) ?? null,
    tutti: (d) => transazione(d, 'readonly', (s) => s.getAll()),
    elimina: async (d, id) => void (await transazione(d, 'readwrite', (s) => s.delete(id))),
  };
}
