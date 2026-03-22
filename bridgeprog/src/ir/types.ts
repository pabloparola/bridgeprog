/**
 * IR de programa (opción B del plan): árbol de sentencias para BIG BANG y codegen C.
 * El grafo tipado en `types/ast.ts` sigue siendo la fuente icónica; este IR evoluciona para parser completo.
 */

export type Stmt =
  | { kind: 'raw'; text: string }
  | { kind: 'if'; cond: string; thenSt: Stmt[]; elseSt: Stmt[] }
  | { kind: 'while'; cond: string; body: Stmt[] };

export interface Program {
  statements: Stmt[];
}
