import type { Edge as VueFlowEdge } from '@vue-flow/core';
import type { AST, ASTNode, Edge as ASTEdge, FlowEdgeKind } from '../types/ast';
import { normalizeEdgeKind } from '../types/ast';
import { cPrintfToImprimir } from './bigBangIoText';

/** Nodo mínimo para Vue Flow (evita genéricos profundos de `Node` en plantillas). */
export interface FlowViewNode {
  id: string;
  type?: string;
  position: { x: number; y: number };
  data: { label: string };
  /** Si es false, Vue Flow no borra el nodo con tecla ni API (p. ej. Inicio/Fin). */
  deletable?: boolean;
}

const FLOW_TO_AST: Record<string, ASTNode['type']> = {
  start: 'start',
  end: 'end',
  process: 'process',
  decision: 'decision',
  loop: 'loop',
  entrada: 'input',
  salida: 'output'
};

function flowTypeToAstType(flowType: string | undefined): ASTNode['type'] {
  if (!flowType) return 'process';
  return FLOW_TO_AST[flowType] ?? 'process';
}

function astTypeToFlowType(t: ASTNode['type']): string {
  if (t === 'input') return 'entrada';
  if (t === 'output') return 'salida';
  return t;
}

type FlowEdgeIn = Pick<VueFlowEdge, 'id' | 'source' | 'target' | 'sourceHandle'> & {
  data?: { kind?: string };
};

function inferKindFromSourceHandle(
  sourceType: string | undefined,
  sourceHandle: string | null | undefined,
  fallback: FlowEdgeKind
): FlowEdgeKind {
  if (!sourceHandle) return fallback;
  if (sourceType === 'decision') {
    if (sourceHandle === 'source-si') return 'branch_true';
    if (sourceHandle === 'source-no') return 'branch_false';
  }
  if (sourceType === 'loop') {
    if (sourceHandle === 'source-cuerpo') return 'loop_body';
    if (sourceHandle === 'source-salir') return 'loop_exit';
  }
  return fallback;
}

export function astToFlow(ast: AST): { nodes: FlowViewNode[]; edges: VueFlowEdge[] } {
  const nodes: FlowViewNode[] = ast.nodes.map((n) => ({
    id: n.id,
    type: n.type === 'process' && n.code === 'union' ? 'union' : astTypeToFlowType(n.type),
    position: { x: n.position.x, y: n.position.y },
    data: {
      label: n.type === 'output' ? cPrintfToImprimir(n.label) : n.label
    },
    ...(n.type === 'start' || n.type === 'end' ? { deletable: false as const } : {})
  }));
  const edges: VueFlowEdge[] = ast.edges.map((e) => {
    const srcNode = ast.nodes.find((n) => n.id === e.source);
    const edge: VueFlowEdge = {
      id: e.id,
      source: e.source,
      target: e.target,
      data: { kind: e.kind ?? 'sequential' }
    };
    if (srcNode?.type === 'decision') {
      if (e.kind === 'branch_true') edge.sourceHandle = 'source-si';
      else if (e.kind === 'branch_false') edge.sourceHandle = 'source-no';
    }
    if (srcNode?.type === 'loop') {
      if (e.kind === 'loop_body') edge.sourceHandle = 'source-cuerpo';
      else if (e.kind === 'loop_exit') edge.sourceHandle = 'source-salir';
    }
    return edge;
  });
  return { nodes, edges };
}

export function flowToAst(nodes: FlowViewNode[], edges: FlowEdgeIn[]): AST {
  const astNodes: ASTNode[] = nodes.map((n) => {
    if (n.type === 'union') {
      return {
        id: n.id,
        type: 'process' as const,
        label: '',
        code: 'union' as const,
        position: { x: n.position.x, y: n.position.y }
      };
    }
    const astType = flowTypeToAstType(n.type);
    const rawLabel = n.data?.label ?? '';
    const label = astType === 'output' ? cPrintfToImprimir(rawLabel) : rawLabel;
    return {
      id: n.id,
      type: astType,
      label,
      position: { x: n.position.x, y: n.position.y }
    };
  });
  const astEdges: ASTEdge[] = edges.map((e, i) => {
    const src = nodes.find((n) => n.id === e.source);
    let kind = normalizeEdgeKind(e.data?.kind);
    if (kind === 'sequential') {
      const inferred = inferKindFromSourceHandle(src?.type, e.sourceHandle, 'sequential');
      if (inferred !== 'sequential') kind = inferred;
    }
    return {
      id: e.id != null && String(e.id) !== '' ? String(e.id) : `e-${i}-${e.source}-${e.target}`,
      source: e.source,
      target: e.target,
      kind
    };
  });
  return { nodes: astNodes, edges: astEdges };
}
