export function cellaCsv(e) {
  if (e == null) return ``;
  let t = typeof e == `number` ? String(e).replace(`.`, `,`) : String(e);
  return (
    typeof e != `number` && /^[=+\-@\t\r]/.test(t) && (t = `'` + t),
    /[";\n\r]/.test(t) ? `"${t.replace(/"/g, `""`)}"` : t
  );
}
