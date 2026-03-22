/** Salida C → texto BIG BANG en diagrama y pseudocódigo. */
export function cPrintfToImprimir(label: string): string {
  const t = label.trim();
  if (!/^printf\s*\(/i.test(t)) return label;
  return t.replace(/^printf\s*/i, 'imprimir ').replace(/;+\s*$/g, '').trim();
}

/** BIG BANG `imprimir (...)` → sentencia C `printf(...)`. */
export function bigBangImprimirToPrintf(label: string): string {
  const t = label.trim();
  if (!/^imprimir\s+/i.test(t)) return label;
  return t.replace(/^imprimir\s+/i, 'printf ').replace(/;+\s*$/g, '').trim();
}
