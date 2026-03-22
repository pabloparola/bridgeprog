import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { AST } from '../types/ast';

/** AST inicial alineado con el diagrama por defecto (un solo nodo inicio). */
export const defaultInitialAST: AST = {
  nodes: [
    {
      id: '1',
      type: 'start',
      label: 'Inicio',
      position: { x: 250, y: 50 }
    }
  ],
  edges: []
};

export const useEditorStore = defineStore('editor', () => {
  const ast = ref<AST>(JSON.parse(JSON.stringify(defaultInitialAST)) as AST);
  const pseudocode = ref('INICIO\n\nFIN');
  const codeC = ref('#include <stdio.h>\n\nint main() {\n  \n  return 0;\n}');
  const activeFrame = ref<'iconico' | 'intermedio' | 'simbolico'>('iconico');
  const isSyncing = ref(false);
  const lastSyncTime = ref<number | null>(null);

  function setAST(newAst: AST) {
    ast.value = newAst;
    lastSyncTime.value = Date.now();
  }

  function setPseudocode(code: string) {
    pseudocode.value = code;
    lastSyncTime.value = Date.now();
  }

  function setCodeC(code: string) {
    codeC.value = code;
    lastSyncTime.value = Date.now();
  }

  function setActiveFrame(frame: 'iconico' | 'intermedio' | 'simbolico') {
    activeFrame.value = frame;
  }

  function setSyncing(v: boolean) {
    isSyncing.value = v;
  }

  return {
    ast,
    pseudocode,
    codeC,
    activeFrame,
    isSyncing,
    lastSyncTime,
    setAST,
    setPseudocode,
    setCodeC,
    setActiveFrame,
    setSyncing
  };
});
