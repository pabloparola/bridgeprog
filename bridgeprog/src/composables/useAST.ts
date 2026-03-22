import {
  astToC,
  astToPseudocode,
  cToAST,
  pseudocodeToAST
} from '../services/converter';

/** Transformaciones vía `converter.ts`; el AST vivo está en `useEditorStore().ast`. */
export function useAST() {
  return {
    parsePseudocode: pseudocodeToAST,
    astToPseudocode,
    codeToAST: cToAST,
    astToCode: astToC
  };
}
