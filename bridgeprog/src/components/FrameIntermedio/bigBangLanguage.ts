import {
  LanguageSupport,
  StreamLanguage,
  type StreamParser,
  type StringStream
} from '@codemirror/language';

const RESERVED = new Set([
  'INICIO',
  'FIN',
  'SI',
  'SINO',
  'MIENTRAS',
  'PARA',
  'LEER',
  'ESCRIBIR'
]);

function readWord(stream: StringStream): string {
  stream.eatWhile(/[\w]/);
  return stream.current();
}

const bigBangParser: StreamParser<null> = {
  name: 'bigBang',
  startState: () => null,
  languageData: {
    commentTokens: { line: '//' }
  },
  token(stream) {
    if (stream.eatSpace()) return null;

    if (stream.peek() === '#') {
      stream.skipToEnd();
      return 'comment';
    }

    if (stream.match('//')) {
      stream.skipToEnd();
      return 'comment';
    }

    const ch = stream.peek();
    if (ch && /[A-Za-z_]/.test(ch)) {
      readWord(stream);
      const w = stream.current();
      if (RESERVED.has(w)) return 'keyword';
      return 'variableName';
    }

    stream.next();
    return null;
  }
};

const bigBangLanguage = StreamLanguage.define(bigBangParser);

/** Soporte de lenguaje BIG BANG (pseudocódigo reservado en mayúsculas). */
export function bigBang(): LanguageSupport {
  return new LanguageSupport(bigBangLanguage);
}
