/**
 * Parser mínimo del cuerpo de main() para generar un CFG con ramas (if/else, while).
 * No es un front-end C completo; cubre el subset pedagógico habitual (declaraciones, printf, scanf, return).
 */

export type StmtC =
  | { type: 'expr'; text: string }
  | { type: 'printf'; text: string }
  | { type: 'scanf'; text: string }
  | { type: 'return'; text: string }
  | { type: 'if'; cond: string; then: StmtC[]; else: StmtC[] }
  | { type: 'while'; cond: string; body: StmtC[] };

function stripLineComments(code: string): string {
  const out: string[] = [];
  for (const line of code.split('\n')) {
    let i = 0;
    let cut = line.length;
    while (i < line.length - 1) {
      if (line[i] === '/' && line[i + 1] === '/') {
        cut = i;
        break;
      }
      i++;
    }
    out.push(line.slice(0, cut));
  }
  return out.join('\n');
}

function stripBlockComments(code: string): string {
  let r = '';
  let i = 0;
  while (i < code.length) {
    if (code[i] === '/' && code[i + 1] === '*') {
      i += 2;
      while (i < code.length - 1 && !(code[i] === '*' && code[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    r += code[i];
    i++;
  }
  return r;
}

export function preprocessC(code: string): string {
  return stripBlockComments(stripLineComments(code));
}

function skipWs(s: string, i: number): number {
  while (i < s.length && /\s/.test(s[i]!)) i++;
  return i;
}

function startsWord(s: string, i: number, w: string): boolean {
  if (!s.slice(i, i + w.length).toLowerCase().startsWith(w.toLowerCase())) return false;
  const after = i + w.length;
  const c = s[after];
  if (c === undefined) return true;
  return !/[a-z0-9_]/i.test(c);
}

/** Lee hasta `;` respetando paréntesis, llaves en cadenas y literales " ' */
export function readUntilSemicolon(s: string, start: number): { text: string; next: number } | null {
  let i = skipWs(s, start);
  if (i >= s.length) return null;
  const from = i;
  let depthParen = 0;
  let depthBracket = 0;
  let str: '"' | "'" | null = null;
  while (i < s.length) {
    const ch = s[i]!;
    if (str) {
      if (ch === '\\' && i + 1 < s.length) {
        i += 2;
        continue;
      }
      if (ch === str) str = null;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      str = ch as '"' | "'";
      i++;
      continue;
    }
    if (ch === '/' && s[i + 1] === '/') break;
    if (ch === '(') depthParen++;
    else if (ch === ')') depthParen = Math.max(0, depthParen - 1);
    else if (ch === '[') depthBracket++;
    else if (ch === ']') depthBracket = Math.max(0, depthBracket - 1);
    else if (ch === ';' && depthParen === 0 && depthBracket === 0) {
      return { text: s.slice(from, i).trim(), next: i + 1 };
    }
    i++;
  }
  return null;
}

/** Contenido entre paréntesis tras `(`, i apunta justo después de `(`. */
function readParenContents(s: string, i: number): { inner: string; next: number } | null {
  let depth = 1;
  const start = i;
  let str: '"' | "'" | null = null;
  while (i < s.length) {
    const ch = s[i]!;
    if (str) {
      if (ch === '\\' && i + 1 < s.length) {
        i += 2;
        continue;
      }
      if (ch === str) str = null;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      str = ch as '"' | "'";
      i++;
      continue;
    }
    if (ch === '(') depth++;
    else if (ch === ')') {
      depth--;
      if (depth === 0) {
        return { inner: s.slice(start, i).trim(), next: i + 1 };
      }
    }
    i++;
  }
  return null;
}

/** Bloque `{ ... }`; i en la posición de `{`. */
function readBraceBlock(s: string, i: number): { inner: string; next: number } | null {
  if (s[i] !== '{') return null;
  let depth = 1;
  const start = i + 1;
  i++;
  let str: '"' | "'" | null = null;
  while (i < s.length) {
    const ch = s[i]!;
    if (str) {
      if (ch === '\\' && i + 1 < s.length) {
        i += 2;
        continue;
      }
      if (ch === str) str = null;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      str = ch as '"' | "'";
      i++;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return { inner: s.slice(start, i), next: i + 1 };
      }
    }
    i++;
  }
  return null;
}

export function parseStmtList(body: string): StmtC[] {
  const stmts: StmtC[] = [];
  let i = skipWs(body, 0);
  while (i < body.length) {
    i = skipWs(body, i);
    if (i >= body.length) break;

    if (startsWord(body, i, 'if')) {
      const parsed = parseIf(body, i);
      if (!parsed) break;
      stmts.push(parsed.stmt);
      i = parsed.next;
      continue;
    }
    if (startsWord(body, i, 'while')) {
      const parsed = parseWhile(body, i);
      if (!parsed) break;
      stmts.push(parsed.stmt);
      i = parsed.next;
      continue;
    }

    const semi = readUntilSemicolon(body, i);
    if (!semi) break;
    i = semi.next;
    const t = semi.text.trim();
    if (!t || t === ';') continue;

    if (startsWord(t, 0, 'printf')) stmts.push({ type: 'printf', text: t });
    else if (startsWord(t, 0, 'scanf')) stmts.push({ type: 'scanf', text: t });
    else if (startsWord(t, 0, 'return')) stmts.push({ type: 'return', text: t });
    else stmts.push({ type: 'expr', text: t });
  }
  return stmts;
}

function parseIf(
  s: string,
  i: number
): { stmt: StmtC; next: number } | null {
  if (!startsWord(s, i, 'if')) return null;
  i = skipWs(s, i + 2);
  if (s[i] !== '(') return null;
  const condR = readParenContents(s, i + 1);
  if (!condR) return null;
  i = skipWs(s, condR.next);
  let thenStmts: StmtC[];
  let next: number;
  if (s[i] === '{') {
    const blk = readBraceBlock(s, i);
    if (!blk) return null;
    thenStmts = parseStmtList(blk.inner);
    next = blk.next;
  } else {
    const one = parseOneStatement(s, i);
    if (!one) return null;
    thenStmts = [one.stmt];
    next = one.next;
  }
  i = skipWs(s, next);
  let elseStmts: StmtC[] = [];
  if (startsWord(s, i, 'else')) {
    i = skipWs(s, i + 4);
    if (s[i] === '{') {
      const blk = readBraceBlock(s, i);
      if (!blk) return null;
      elseStmts = parseStmtList(blk.inner);
      next = blk.next;
    } else {
      const one = parseOneStatement(s, i);
      if (!one) return null;
      elseStmts = [one.stmt];
      next = one.next;
    }
  } else {
    next = i;
  }
  return { stmt: { type: 'if', cond: condR.inner, then: thenStmts, else: elseStmts }, next };
}

function parseWhile(
  s: string,
  i: number
): { stmt: StmtC; next: number } | null {
  if (!startsWord(s, i, 'while')) return null;
  i = skipWs(s, i + 5);
  if (s[i] !== '(') return null;
  const condR = readParenContents(s, i + 1);
  if (!condR) return null;
  i = skipWs(s, condR.next);
  let body: StmtC[];
  let next: number;
  if (s[i] === '{') {
    const blk = readBraceBlock(s, i);
    if (!blk) return null;
    body = parseStmtList(blk.inner);
    next = blk.next;
  } else {
    const one = parseOneStatement(s, i);
    if (!one) return null;
    body = [one.stmt];
    next = one.next;
  }
  return { stmt: { type: 'while', cond: condR.inner, body }, next };
}

/** Una sola sentencia (if/while/bloque o hasta `;`). */
function parseOneStatement(
  s: string,
  i: number
): { stmt: StmtC; next: number } | null {
  i = skipWs(s, i);
  if (startsWord(s, i, 'if')) {
    const p = parseIf(s, i);
    return p ? { stmt: p.stmt, next: p.next } : null;
  }
  if (startsWord(s, i, 'while')) {
    const p = parseWhile(s, i);
    return p ? { stmt: p.stmt, next: p.next } : null;
  }
  if (s[i] === '{') {
    const blk = readBraceBlock(s, i);
    if (!blk) return null;
    return { stmt: { type: 'expr', text: `{ ${blk.inner.trim()} }` }, next: blk.next };
  }
  const semi = readUntilSemicolon(s, i);
  if (!semi) return null;
  const t = semi.text.trim();
  if (startsWord(t, 0, 'printf')) return { stmt: { type: 'printf', text: t }, next: semi.next };
  if (startsWord(t, 0, 'scanf')) return { stmt: { type: 'scanf', text: t }, next: semi.next };
  if (startsWord(t, 0, 'return')) return { stmt: { type: 'return', text: t }, next: semi.next };
  return { stmt: { type: 'expr', text: t }, next: semi.next };
}

/** Extrae el cuerpo de main (primera función main encontrada). */
export function extractMainBody(code: string): string | null {
  const c = preprocessC(code);
  const m = c.match(/\b(int|void)\s+main\s*\(\s*[^)]*\)\s*\{/i);
  if (!m || m.index === undefined) return null;
  const open = m.index + m[0].length - 1;
  const blk = readBraceBlock(c, open);
  return blk ? blk.inner : null;
}
