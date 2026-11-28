// Adattatore senza persistenza: usato nei test e se il browser non permette di salvare.
export function apriMemoria() {
  const depositi = new Map();
  const deposito = (d) => depositi.get(d) ?? depositi.set(d, new Map()).get(d);
  return {
    persistente: false,
    salva: async (d, r) => void deposito(d).set(r.id, structuredClone(r)),
    leggi: async (d, id) => structuredClone(deposito(d).get(id) ?? null),
    tutti: async (d) => [...deposito(d).values()].map((r) => structuredClone(r)),
    elimina: async (d, id) => void deposito(d).delete(id),
  };
}
