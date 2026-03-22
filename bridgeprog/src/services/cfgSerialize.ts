import type { ASTNode, Edge, FlowEdgeKind } from '../types/ast';
import { normalizeEdgeKind } from '../types/ast';
import { bigBangImprimirToPrintf, cPrintfToImprimir } from '../utils/bigBangIoText';

function nodeMap(nodes: ASTNode[]): Map<string, ASTNode> {
  return new Map(nodes.map((n) => [n.id, n]));
}

function outgoing(edges: Edge[], sourceId: string): Edge[] {
  return edges.filter((e) => e.source === sourceId);
}

function kindOf(e: Edge): FlowEdgeKind {
  return normalizeEdgeKind(e.kind);
}

function sequentialNext(edges: Edge[], sourceId: string): Edge | undefined {
  const outs = outgoing(edges, sourceId);
  const seq = outs.find((e) => kindOf(e) === 'sequential');
  if (seq) return seq;
  return outs[0];
}

function bfsDist(start: string, edges: Edge[]): Map<string, number> {
  const dist = new Map<string, number>();
  const q: string[] = [start];
  dist.set(start, 0);
  while (q.length) {
    const u = q.shift()!;
    const d = dist.get(u)!;
    for (const e of outgoing(edges, u)) {
      if (!dist.has(e.target)) {
        dist.set(e.target, d + 1);
        q.push(e.target);
      }
    }
  }
  return dist;
}

function findMergeNode(
  decisionId: string,
  trueTarget: string,
  falseTarget: string,
  edges: Edge[]
): string | null {
  const dT = bfsDist(trueTarget, edges);
  const dF = bfsDist(falseTarget, edges);
  let best: string | null = null;
  let bestSum = Infinity;
  for (const [node, dt] of dT) {
    if (node === decisionId) continue;
    const df = dF.get(node);
    if (df === undefined) continue;
    const s = dt + df;
    if (s < bestSum) {
      bestSum = s;
      best = node;
    }
  }
  return best;
}

function stripSiPrefix(label: string): string {
  return label.replace(/^\s*SI\s+/i, '').trim() || '1';
}

function conditionFromLoopLabel(label: string): string {
  const t = label.trim();
  if (/^MIENTRAS\s+/i.test(t)) return t.replace(/^\s*MIENTRAS\s+/i, '').trim() || '1';
  if (/^PARA\s+/i.test(t)) return t.replace(/^\s*PARA\s+/i, '').trim() || '1';
  return t || '1';
}

/** `return 0` (o `return 0;`) en C → palabra reservada FIN en BIG BANG. */
function isReturnZeroLine(label: string): boolean {
  return /^\s*return\s+0\s*;?\s*$/i.test(label.trim());
}

function processNodeToPseudocodeLine(node: ASTNode): string {
  if (node.type === 'output') return cPrintfToImprimir(node.label);
  if (node.type === 'process' && isReturnZeroLine(node.label)) return 'FIN';
  if (node.type === 'process' && /^printf\s*\(/i.test(node.label.trim())) {
    return cPrintfToImprimir(node.label);
  }
  return node.label;
}

/**
 * Serializa el CFG a pseudocódigo BIG BANG (ramas SI/SINO; MIENTRAS con loop_body/loop_exit).
 */
export function cfgToPseudocode(nodes: ASTNode[], edges: Edge[]): string {
  const nm = nodeMap(nodes);
  const start = nodes.find((n) => n.type === 'start');
  if (!start) return 'INICIO\n\nFIN';

  const lines: string[] = ['INICIO'];

  function emitBlock(fromId: string, stopAt: string | null, depth: number): void {
    let cur: string | null = fromId;
    const ind = (s: string) => '  '.repeat(Math.max(0, depth)) + s;

    while (cur && cur !== stopAt) {
      const node = nm.get(cur);
      if (!node) break;

      if (node.type === 'end') {
        lines.push('');
        lines.push(ind('FIN'));
        return;
      }

      if (node.type === 'start') {
        const e = sequentialNext(edges, cur);
        cur = e?.target ?? null;
        continue;
      }

      if (node.type === 'decision') {
        const outs = outgoing(edges, cur);
        let tEdge = outs.find((e) => kindOf(e) === 'branch_true');
        let fEdge = outs.find((e) => kindOf(e) === 'branch_false');
        if (!tEdge || !fEdge) {
          const rest = outs.filter((e) => kindOf(e) === 'sequential' || !e.kind);
          if (rest.length >= 2) {
            tEdge = tEdge ?? rest[0];
            fEdge = fEdge ?? rest[1];
          } else if (rest.length === 1) {
            lines.push(ind(node.label));
            cur = rest[0].target;
            continue;
          } else {
            lines.push(ind(node.label));
            const nx = sequentialNext(edges, cur);
            cur = nx?.target ?? null;
            continue;
          }
        }

        const merge = findMergeNode(cur, tEdge.target, fEdge.target, edges);
        lines.push(ind(node.label));
        emitBlock(tEdge.target, merge, depth + 1);
        lines.push(ind('SINO'));
        emitBlock(fEdge.target, merge, depth + 1);
        lines.push(ind('FIN SI'));
        cur = merge;
        continue;
      }

      if (node.type === 'loop') {
        const outs = outgoing(edges, cur);
        const bodyE = outs.find((e) => kindOf(e) === 'loop_body');
        const exitE = outs.find((e) => kindOf(e) === 'loop_exit');
        if (bodyE && exitE) {
          const merge = exitE.target;
          lines.push(ind(`MIENTRAS ${conditionFromLoopLabel(node.label)}`));
          emitBlock(bodyE.target, merge, depth + 1);
          lines.push(ind('FIN MIENTRAS'));
          cur = merge;
          continue;
        }
      }

      if (
        (node.type === 'process' || node.type === 'input' || node.type === 'output') &&
        !node.label.trim()
      ) {
        const nextE = sequentialNext(edges, cur);
        cur = nextE?.target ?? null;
        continue;
      }

      const pseudoLine = processNodeToPseudocodeLine(node);
      lines.push(ind(pseudoLine));

      let nextE = sequentialNext(edges, cur);
      let nextId = nextE?.target ?? null;
      if (pseudoLine.trim() === 'FIN' && nextId) {
        const nxt = nm.get(nextId);
        if (nxt?.type === 'end') {
          nextId = null;
        }
      }
      cur = nextId;
    }
  }

  const first = sequentialNext(edges, start.id);
  if (first) emitBlock(first.target, null, 0);
  else lines.push('');

  const hasFin = lines.some((l) => l.trim() === 'FIN');
  if (!hasFin) lines.push('FIN');

  return lines.join('\n');
}

/**
 * Serializa el CFG a C (if/else, while para bucles tipados).
 */
export function cfgToC(nodes: ASTNode[], edges: Edge[]): string {
  const nm = nodeMap(nodes);
  const start = nodes.find((n) => n.type === 'start');
  if (!start) return '#include <stdio.h>\n\nint main() {\n  return 0;\n}\n';

  const body: string[] = [];

  function emitC(fromId: string, stopAt: string | null, depth: number): void {
    let cur: string | null = fromId;
    const pad = () => '  '.repeat(depth + 2);

    while (cur && cur !== stopAt) {
      const node = nm.get(cur);
      if (!node) break;

      if (node.type === 'end') return;

      if (node.type === 'start') {
        const e = sequentialNext(edges, cur);
        cur = e?.target ?? null;
        continue;
      }

      if (node.type === 'decision') {
        const outs = outgoing(edges, cur);
        let tEdge = outs.find((e) => kindOf(e) === 'branch_true');
        let fEdge = outs.find((e) => kindOf(e) === 'branch_false');
        if (!tEdge || !fEdge) {
          const rest = outs.filter((e) => kindOf(e) === 'sequential' || !e.kind);
          if (rest.length >= 2) {
            tEdge = tEdge ?? rest[0];
            fEdge = fEdge ?? rest[1];
          } else if (rest.length === 1) {
            body.push(`${pad()}// ${node.label}`);
            cur = rest[0].target;
            continue;
          } else {
            body.push(`${pad()}// ${node.label}`);
            const nx = sequentialNext(edges, cur);
            cur = nx?.target ?? null;
            continue;
          }
        }
        const merge = findMergeNode(cur, tEdge.target, fEdge.target, edges);
        const cond = stripSiPrefix(node.label);
        body.push(`${pad()}if (${cond}) {`);
        emitC(tEdge.target, merge, depth + 1);
        body.push(`${pad()}} else {`);
        emitC(fEdge.target, merge, depth + 1);
        body.push(`${pad()}}`);
        cur = merge;
        continue;
      }

      if (node.type === 'loop') {
        const outs = outgoing(edges, cur);
        const bodyE = outs.find((e) => kindOf(e) === 'loop_body');
        const exitE = outs.find((e) => kindOf(e) === 'loop_exit');
        if (bodyE && exitE) {
          const merge = exitE.target;
          const cond = conditionFromLoopLabel(node.label);
          body.push(`${pad()}while (${cond}) {`);
          emitC(bodyE.target, merge, depth + 1);
          body.push(`${pad()}}`);
          cur = merge;
          continue;
        }
      }

      if (node.type === 'process' || node.type === 'input' || node.type === 'output') {
        if (node.label.trim()) {
          const raw =
            node.type === 'output' ? bigBangImprimirToPrintf(node.label) : node.label;
          body.push(`${pad()}${raw};`);
        }
      }

      const nextE = sequentialNext(edges, cur);
      cur = nextE?.target ?? null;
    }
  }

  const first = sequentialNext(edges, start.id);
  if (first) emitC(first.target, null, 0);

  const bodyText = body.join('\n');
  const hasReturn = /\breturn\b/.test(bodyText);
  const defaultReturn = hasReturn ? '' : '\n  return 0';

  return `#include <stdio.h>\n\nint main() {\n${bodyText}${defaultReturn}\n}\n`;
}
