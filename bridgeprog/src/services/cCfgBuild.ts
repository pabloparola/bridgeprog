import type { AST, ASTNode, Edge } from '../types/ast';
import type { FlowEdgeKind } from '../types/ast';
import { cPrintfToImprimir } from '../utils/bigBangIoText';
import type { StmtC } from './cParseMain';

interface BuildCtx {
  nodes: ASTNode[];
  edges: Edge[];
  ni: number;
  ei: number;
  y: number;
}

function pushNode(ctx: BuildCtx, partial: Omit<ASTNode, 'id' | 'position'>): ASTNode {
  const id = `node-${ctx.ni++}`;
  const node: ASTNode = {
    id,
    ...partial,
    position: { x: 250, y: ctx.y }
  };
  ctx.y += 90;
  ctx.nodes.push(node);
  return node;
}

function link(ctx: BuildCtx, source: string, target: string, kind: FlowEdgeKind): void {
  ctx.edges.push({ id: `edge-${ctx.ei++}`, source, target, kind });
}

function addMerge(ctx: BuildCtx): ASTNode {
  return pushNode(ctx, { type: 'process', label: '', code: 'union' });
}

/** En el diagrama icónico, `return 0` equivale al nodo Fin (sin caja de proceso). */
function isReturnZero(text: string): boolean {
  return /^\s*return\s+0\s*;?\s*$/i.test(text.trim());
}

/**
 * Emite una lista de sentencias: todo camino sale hacia `succId`.
 * `predKind` es el tipo de arista desde `predId` hacia la primera sentencia (p. ej. branch_true).
 */
function emitStmtAt(
  stmts: StmtC[],
  i: number,
  ctx: BuildCtx,
  predId: string | null,
  predKind: FlowEdgeKind,
  succId: string
): void {
  if (i >= stmts.length) {
    if (predId) link(ctx, predId, succId, predKind);
    return;
  }

  const st = stmts[i]!;

  if (st.type === 'return' && isReturnZero(st.text)) {
    if (predId) link(ctx, predId, succId, predKind);
    return;
  }

  if (st.type === 'expr' || st.type === 'return') {
    const n = pushNode(ctx, { type: 'process', label: st.text });
    if (predId) link(ctx, predId, n.id, predKind);
    emitStmtAt(stmts, i + 1, ctx, n.id, 'sequential', succId);
    return;
  }

  if (st.type === 'printf') {
    const n = pushNode(ctx, { type: 'output', label: cPrintfToImprimir(st.text) });
    if (predId) link(ctx, predId, n.id, predKind);
    emitStmtAt(stmts, i + 1, ctx, n.id, 'sequential', succId);
    return;
  }

  if (st.type === 'scanf') {
    const n = pushNode(ctx, { type: 'input', label: st.text });
    if (predId) link(ctx, predId, n.id, predKind);
    emitStmtAt(stmts, i + 1, ctx, n.id, 'sequential', succId);
    return;
  }

  if (st.type === 'if') {
    const d = pushNode(ctx, { type: 'decision', label: `SI ${st.cond}` });
    if (predId) link(ctx, predId, d.id, predKind);
    let mergeId = succId;
    if (i + 1 < stmts.length) mergeId = addMerge(ctx).id;
    emitStmtAt(st.then, 0, ctx, d.id, 'branch_true', mergeId);
    emitStmtAt(st.else, 0, ctx, d.id, 'branch_false', mergeId);
    if (i + 1 < stmts.length) emitStmtAt(stmts, i + 1, ctx, mergeId, 'sequential', succId);
    return;
  }

  if (st.type === 'while') {
    const loop = pushNode(ctx, { type: 'loop', label: `MIENTRAS ${st.cond}` });
    if (predId) link(ctx, predId, loop.id, predKind);
    let mergeId = succId;
    if (i + 1 < stmts.length) mergeId = addMerge(ctx).id;
    link(ctx, loop.id, mergeId, 'loop_exit');
    emitStmtAt(st.body, 0, ctx, loop.id, 'loop_body', loop.id);
    if (i + 1 < stmts.length) emitStmtAt(stmts, i + 1, ctx, mergeId, 'sequential', succId);
    return;
  }
}

export function stmtsToAst(stmts: StmtC[]): AST {
  const ctx: BuildCtx = { nodes: [], edges: [], ni: 0, ei: 0, y: 50 };
  const start = pushNode(ctx, { type: 'start', label: 'Inicio' });
  const endId = 'node-end';
  emitStmtAt(stmts, 0, ctx, start.id, 'sequential', endId);
  ctx.nodes.push({
    id: endId,
    type: 'end',
    label: 'Fin',
    position: { x: 250, y: ctx.y }
  });
  return { nodes: ctx.nodes, edges: ctx.edges };
}
