import { nextTick, ref, watch } from 'vue';
import { useEditorStore } from '../stores/editorStore';
import { useTelemetryStore } from '../stores/telemetryStore';
import { useAST } from './useAST';

export function useSync() {
  const editorStore = useEditorStore();
  const telemetryStore = useTelemetryStore();
  const { parsePseudocode, astToPseudocode, codeToAST, astToCode } = useAST();

  const syncDirection = ref<
    'none' | 'pseudocode-to-ast' | 'ast-to-pseudocode' | 'code-to-ast' | 'ast-to-code' | 'ast-to-all-text'
  >('none');

  /** Evita que el watch de pseudocódigo reemplace el AST tras hidratar desde pestaña o push desde diagrama. */
  let suppressPseudocodeToAst = false;
  /** Evita que el watch de C reemplace el AST tras hidratar desde pestaña. */
  let suppressCodeToAst = false;

  watch(
    () => editorStore.pseudocode,
    (newPseudocode) => {
      if (
        suppressPseudocodeToAst ||
        editorStore.isSyncing ||
        editorStore.activeFrame !== 'intermedio'
      ) {
        return;
      }
      editorStore.setSyncing(true);
      syncDirection.value = 'pseudocode-to-ast';

      const newAst = parsePseudocode(newPseudocode);
      editorStore.setAST(newAst);

      telemetryStore.trackEvent('sync_pseudocode_to_ast', {
        lines: newPseudocode.split('\n').length
      });

      void nextTick(() => {
        editorStore.setSyncing(false);
        syncDirection.value = 'none';
      });
    }
  );

  watch(
    () => editorStore.codeC,
    (newCode) => {
      if (suppressCodeToAst || editorStore.isSyncing || editorStore.activeFrame !== 'simbolico') {
        return;
      }
      editorStore.setSyncing(true);
      syncDirection.value = 'code-to-ast';

      const newAst = codeToAST(newCode);
      editorStore.setAST(newAst);

      telemetryStore.trackEvent('sync_code_to_ast', { lines: newCode.split('\n').length });

      void nextTick(() => {
        editorStore.setSyncing(false);
        syncDirection.value = 'none';
      });
    }
  );

  /**
   * Sincronización explícita (toolbar): el marco activo empuja hacia el AST o el AST hacia texto.
   */
  function pushActiveFrameToAST() {
    if (editorStore.isSyncing) return;

    const frame = editorStore.activeFrame;
    editorStore.setSyncing(true);

    if (frame === 'intermedio') {
      syncDirection.value = 'pseudocode-to-ast';
      const text = editorStore.pseudocode;
      editorStore.setAST(parsePseudocode(text));
      telemetryStore.trackEvent('sync_pseudocode_to_ast', { lines: text.split('\n').length, source: 'toolbar' });
    } else if (frame === 'simbolico') {
      syncDirection.value = 'code-to-ast';
      const text = editorStore.codeC;
      editorStore.setAST(codeToAST(text));
      telemetryStore.trackEvent('sync_code_to_ast', { lines: text.split('\n').length, source: 'toolbar' });
    } else {
      syncDirection.value = 'ast-to-all-text';
      suppressPseudocodeToAst = true;
      suppressCodeToAst = true;
      const { nodes, edges } = editorStore.ast;
      editorStore.setPseudocode(astToPseudocode(nodes, edges));
      editorStore.setCodeC(astToCode(nodes, edges));
      telemetryStore.trackEvent('sync_ast_to_pseudocode', { source: 'toolbar' });
      telemetryStore.trackEvent('sync_ast_to_code', { source: 'toolbar' });
      void nextTick(() => {
        suppressPseudocodeToAst = false;
        suppressCodeToAst = false;
      });
    }

    void nextTick(() => {
      editorStore.setSyncing(false);
      syncDirection.value = 'none';
    });
  }

  /**
   * Al cambiar de pestaña: rellenar editores de texto desde el AST (el diagrama ya sigue el AST por watch).
   */
  function hydrateFrameFromAst(frame: 'iconico' | 'intermedio' | 'simbolico') {
    if (frame === 'iconico') return;

    editorStore.setSyncing(true);

    if (frame === 'intermedio') {
      suppressPseudocodeToAst = true;
      syncDirection.value = 'ast-to-pseudocode';
      editorStore.setPseudocode(astToPseudocode(editorStore.ast.nodes, editorStore.ast.edges));
      telemetryStore.trackEvent('sync_ast_to_pseudocode', { source: 'tab' });
    } else {
      suppressCodeToAst = true;
      syncDirection.value = 'ast-to-code';
      editorStore.setCodeC(astToCode(editorStore.ast.nodes, editorStore.ast.edges));
      telemetryStore.trackEvent('sync_ast_to_code', { source: 'tab' });
    }

    void nextTick(() => {
      suppressPseudocodeToAst = false;
      suppressCodeToAst = false;
      editorStore.setSyncing(false);
      syncDirection.value = 'none';
    });
  }

  return {
    syncDirection,
    pushActiveFrameToAST,
    hydrateFrameFromAst
  };
}
