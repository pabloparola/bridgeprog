/**
 * Modelo canónico (opción A del plan): grafo de flujo con aristas tipadas para ramas y bucles.
 * Un IR de sentencias (opción B) vive aparte en `src/ir/` para evolución futura.
 */
export interface ASTNode {
  id: string;
  type: 'start' | 'end' | 'input' | 'output' | 'process' | 'decision' | 'loop';
  label: string;
  code?: string;
  position: { x: number; y: number };
  /** Opcional: el diagrama en Vue Flow usa `edges`; se mantiene para datos legacy o futura sync. */
  connections?: string[];
}

/** Rol semántico de la arista para recorridos SI/SINO/MIENTRAS (Vue Flow `edge.data.kind`). */
export type FlowEdgeKind =
  | 'sequential'
  | 'branch_true'
  | 'branch_false'
  | 'loop_body'
  | 'loop_exit';

export interface Edge {
  id: string;
  source: string;
  target: string;
  /** Por defecto se trata como `sequential` si falta (datos legacy). */
  kind?: FlowEdgeKind;
}

export interface AST {
  nodes: ASTNode[];
  edges: Edge[];
}

export const FLOW_EDGE_KINDS: FlowEdgeKind[] = [
  'sequential',
  'branch_true',
  'branch_false',
  'loop_body',
  'loop_exit'
];

export function normalizeEdgeKind(k: string | undefined): FlowEdgeKind {
  if (k && (FLOW_EDGE_KINDS as string[]).includes(k)) return k as FlowEdgeKind;
  return 'sequential';
}
