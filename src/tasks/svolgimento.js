export async function eseguiProva(e, t, n, r, i) {
  let a = e.p.salti,
    o = await e.p.prova(
      async (e) => ({
        ripetizione: e,
        dati: await i(),
      }),
      async (i) => {
        (e.s.prove.push({
          blocco: t,
          pratica: n,
          annullata: !0,
          ...r,
          motivo: i,
          ora: new Date().toISOString(),
        }),
          await e.salva());
      },
    );
  return (
    e.s.prove.push({
      blocco: t,
      pratica: n,
      annullata: !1,
      ripetizione: o.ripetizione,
      ...r,
      ...o.dati,
      fotogrammi_in_ritardo: e.p.salti - a,
      ora: new Date().toISOString(),
    }),
    await e.salva(),
    o.dati
  );
}

export const messaggioEsaminatore = (e, t, n, r = `Avanti`) => e.p.chiedi(t, n, [r]);

export const dosePratica = (e) =>
  e <= 8
    ? {
        blocchi: 2,
        prove: 10,
      }
    : {
        blocchi: 1,
        prove: 10,
      };
