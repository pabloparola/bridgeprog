import type { ASTNode, Edge } from '../types/ast';
import { normalizeEdgeKind } from '../types/ast';
import type { Program, Stmt } from './types';

/** Líneas entre INICIO y FIN sin parsear estructuras anidadas (MVP). */
export function parseLinearBigBang(source: string): Program {
  const statements: Stmt[] = [];
  for (const line of source.split('\n')) {
    const t = line.trim();
    if (!t || t === 'INICIO' || t === 'FIN' || t === 'SINO' || t === 'FIN SI' || t === 'FIN MIENTRAS') {
      continue;
    }
    if (t.startsWith('SI ') || t.startsWith('MIENTRAS ') || t.startsWith('PARA ')) {
      statements.push({ kind: 'raw', text: t });
      continue;
    }
    statements.push({ kind: 'raw', text: t });
  }
  return { statements };
}

export function prettyPrintProgram(p: Program): string {
  const lines = ['INICIO'];
  for (const s of p.statements) {
    if (s.kind === 'raw') lines.push(s.text);
    else if (s.kind === 'if') {
      lines.push(`SI ${s.cond}`);
      s.thenSt.forEach((x) => x.kind === 'raw' && lines.push(`  ${x.text}`));
      lines.push('SINO');
      s.elseSt.forEach((x) => x.kind === 'raw' && lines.push(`  ${x.text}`));
      lines.push('FIN SI');
    } else {
      lines.push(`MIENTRAS ${s.cond}`);
      s.body.forEach((x) => x.kind === 'raw' && lines.push(`  ${x.text}`));
      lines.push('FIN MIENTRAS');
    }
  }
  lines.push('FIN');
  return lines.join('\n');
}

export function codegenCFromProgram(p: Program): string {
  const parts: string[] = [];
  for (const s of p.statements) {
    if (s.kind === 'raw') parts.push(`  ${s.text};`);
    else if (s.kind === 'if') {
      parts.push(`  if (${s.cond}) {`);
      s.thenSt.forEach((x) => x.kind === 'raw' && parts.push(`    ${x.text};`));
      parts.push(`  } else {`);
      s.elseSt.forEach((x) => x.kind === 'raw' && parts.push(`    ${x.text};`));
      parts.push(`  }`);
    } else {
      parts.push(`  while (${s.cond}) {`);
      s.body.forEach((x) => x.kind === 'raw' && parts.push(`    ${x.text};`));
      parts.push(`  }`);
    }
  }
  return `#include <stdio.h>\n\nint main() {\n${parts.join('\n')}\n\n  return 0;\n}\n`;
}

/** Recorre solo aristas `sequential` desde el primer sucesor de `start` hasta `end` (proyección lineal a IR). */
export function astToProgramLinear(nodes: ASTNode[], edges: Edge[]): Program {
  const nm = new Map(nodes.map((n) => [n.id, n]));
  const start = nodes.find((n) => n.type === 'start');
  if (!start) return { statements: [] };

  const statements: Stmt[] = [];
  const out = (id: string) =>
    edges.filter((e) => e.source === id && normalizeEdgeKind(e.kind) === 'sequential');

  let cur: string | undefined = out(start.id)[0]?.target;
  while (cur) {
    const n = nm.get(cur);
    if (!n) break;
    if (n.type === 'end') break;
    if (n.type !== 'start') statements.push({ kind: 'raw', text: n.label });
    cur = out(cur)[0]?.target;
  }
  return { statements };
}
