import type { AST, ASTNode, Edge } from '../types/ast';
import { stmtsToAst } from './cCfgBuild';
import { extractMainBody, parseStmtList } from './cParseMain';
import { cfgToC, cfgToPseudocode } from './cfgSerialize';

export function pseudocodeToAST(pseudocode: string): AST {
  const lines = pseudocode.split('\n');
  const nodes: ASTNode[] = [];
  let y = 50;
  let id = 0;

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (trimmed === 'INICIO') {
      nodes.push({ id: `node-${id++}`, type: 'start', label: 'Inicio', position: { x: 250, y } });
    } else if (trimmed === 'FIN') {
      y += 100;
      nodes.push({ id: `node-${id++}`, type: 'end', label: 'Fin', position: { x: 250, y } });
    } else if (trimmed.startsWith('LEER')) {
      y += 100;
      nodes.push({ id: `node-${id++}`, type: 'input', label: trimmed, position: { x: 250, y } });
    } else if (trimmed.startsWith('ESCRIBIR') || /^imprimir\b/i.test(trimmed)) {
      y += 100;
      nodes.push({ id: `node-${id++}`, type: 'output', label: trimmed, position: { x: 250, y } });
    } else if (trimmed.startsWith('SI') || trimmed.startsWith('MIENTRAS') || trimmed.startsWith('PARA')) {
      y += 100;
      nodes.push({ id: `node-${id++}`, type: 'decision', label: trimmed, position: { x: 250, y } });
    } else if (trimmed && !trimmed.startsWith('}')) {
      y += 100;
      nodes.push({ id: `node-${id++}`, type: 'process', label: trimmed, position: { x: 250, y } });
    }
  });

  const edges: Edge[] = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    edges.push({
      id: `edge-${i}`,
      source: nodes[i].id,
      target: nodes[i + 1].id,
      kind: 'sequential'
    });
  }

  return { nodes, edges };
}

export function astToPseudocode(nodes: ASTNode[], edges: Edge[]): string {
  return cfgToPseudocode(nodes, edges);
}

export function cToAST(code: string): AST {
  const body = extractMainBody(code);
  if (body !== null) {
    const stmts = parseStmtList(body);
    return stmtsToAst(stmts);
  }

  return { nodes: [], edges: [] };
}

export function astToC(nodes: ASTNode[], edges: Edge[]): string {
  return cfgToC(nodes, edges);
}

export function pseudocodeToC(pseudocode: string): string {
  const ast = pseudocodeToAST(pseudocode);
  return astToC(ast.nodes, ast.edges);
}

export function cToPseudocode(code: string): string {
  const ast = cToAST(code);
  return astToPseudocode(ast.nodes, ast.edges);
}
