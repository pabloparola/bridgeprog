<template>
  <div class="code-editor">
    <div class="editor-header">
      <h3>Código C</h3>
      <div class="actions">
        <button
          type="button"
          :disabled="loading"
          @click="onCompile"
          title="Compilar"
        >
          Compilar
        </button>
        <button
          type="button"
          :disabled="loading"
          @click="onExecute"
          title="Ejecutar"
        >
          Ejecutar
        </button>
      </div>
    </div>
    <div ref="editorContainer" class="editor-container"></div>
    <div class="status-line" aria-live="polite">
      <span class="lang-label">C</span>
      <span class="cursor-pos">Línea {{ cursorLine }}, col {{ cursorCol }}</span>
    </div>
    <div v-if="output" class="output-panel">
      <h4>Salida:</h4>
      <pre>{{ output }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue';
import { EditorView } from 'codemirror';
import { EditorState, type Extension } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import { cpp } from '@codemirror/lang-cpp';
import {
  lineNumbers,
  highlightActiveLineGutter,
  highlightSpecialChars,
  drawSelection,
  dropCursor,
  rectangularSelection,
  crosshairCursor,
  highlightActiveLine,
  keymap,
  type ViewUpdate
} from '@codemirror/view';
import {
  foldGutter,
  indentOnInput,
  syntaxHighlighting,
  defaultHighlightStyle,
  bracketMatching,
  foldKeymap,
  indentUnit
} from '@codemirror/language';
import { history, defaultKeymap, historyKeymap } from '@codemirror/commands';
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search';
import { closeBrackets, autocompletion, closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete';
import { lintKeymap } from '@codemirror/lint';
import { useCompiler } from '../../composables/useCompiler';

/** Desactivar si preferís scroll horizontal en lugar de ajuste de línea. */
const LINE_WRAP = false;

const TAB_SIZE = 4;

const props = defineProps<{
  modelValue: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const { compile: compileRemote, execute: executeRemote } = useCompiler();

const editorContainer = ref<HTMLElement | null>(null);
const output = ref<string>('');
const loading = ref(false);
const cursorLine = ref(1);
const cursorCol = ref(1);

let editor: EditorView | null = null;

function applyCursorFromEditorState(state: EditorState) {
  const pos = state.selection.main.head;
  const line = state.doc.lineAt(pos);
  cursorLine.value = line.number;
  cursorCol.value = pos - line.from + 1;
}

function updateCursorFromUpdate(update: ViewUpdate) {
  if (!update.selectionSet && !update.docChanged) return;
  applyCursorFromEditorState(update.state);
}

function buildExtensions() {
  const wrap: Extension[] = LINE_WRAP ? [EditorView.lineWrapping] : [];

  return [
    ...wrap,
    lineNumbers(),
    highlightActiveLineGutter(),
    highlightSpecialChars(),
    history(),
    foldGutter(),
    drawSelection(),
    dropCursor(),
    EditorState.allowMultipleSelections.of(true),
    EditorState.tabSize.of(TAB_SIZE),
    indentUnit.of(' '.repeat(TAB_SIZE)),
    indentOnInput(),
    syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
    bracketMatching(),
    closeBrackets(),
    autocompletion(),
    rectangularSelection(),
    crosshairCursor(),
    highlightActiveLine(),
    highlightSelectionMatches(),
    keymap.of([
      ...closeBracketsKeymap,
      ...defaultKeymap,
      ...searchKeymap,
      ...historyKeymap,
      ...foldKeymap,
      ...completionKeymap,
      ...lintKeymap
    ]),
    cpp(),
    oneDark,
    EditorView.updateListener.of((update) => {
      updateCursorFromUpdate(update);
      if (update.docChanged) {
        emit('update:modelValue', update.state.doc.toString());
      }
    }),
    EditorView.theme({
      '&': { height: '100%' },
      '.cm-scroller': { overflow: 'auto' }
    })
  ];
}

function destroyEditor() {
  if (editor) {
    editor.destroy();
    editor = null;
  }
}

function createEditor() {
  const parent = editorContainer.value;
  if (!parent) return;

  destroyEditor();

  const state = EditorState.create({
    doc: props.modelValue,
    extensions: buildExtensions()
  });

  editor = new EditorView({ state, parent });
  applyCursorFromEditorState(editor.state);
}

function getCode(): string {
  return editor?.state.doc.toString() ?? props.modelValue;
}

onMounted(() => {
  createEditor();
});

onBeforeUnmount(() => {
  destroyEditor();
});

watch(
  () => props.modelValue,
  (newValue) => {
    if (!editor || newValue === editor.state.doc.toString()) return;
    editor.dispatch({
      changes: { from: 0, to: editor.state.doc.length, insert: newValue }
    });
  }
);

async function onCompile() {
  output.value = '';
  loading.value = true;
  try {
    const result = await compileRemote(getCode());
    if (result.success) {
      const parts: string[] = [];
      if (result.output?.trim()) parts.push(result.output.trim());
      if (result.warnings?.length) parts.push('Advertencias:\n' + result.warnings.join('\n'));
      output.value = parts.length ? parts.join('\n\n') : 'Compilación correcta (sin salida).';
    } else {
      output.value = result.error?.trim() || 'Compilación fallida.';
    }
  } catch {
    output.value = 'Error inesperado al compilar.';
  } finally {
    loading.value = false;
  }
}

async function onExecute() {
  output.value = '';
  loading.value = true;
  try {
    const result = await executeRemote(getCode());
    if (result.success) {
      output.value = result.output?.trim() || '(Sin salida estándar)';
      if (result.warnings?.length) {
        output.value += (output.value ? '\n\n' : '') + 'Advertencias:\n' + result.warnings.join('\n');
      }
    } else {
      output.value = result.error?.trim() || 'Ejecución fallida.';
    }
  } catch {
    output.value = 'Error inesperado al ejecutar.';
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.code-editor {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #1e1e1e;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #2d2d2d;
  border-bottom: 1px solid #444;
}

.editor-header h3 {
  margin: 0;
  font-size: 14px;
  color: #fff;
}

.actions {
  display: flex;
  gap: 8px;
}

.actions button {
  padding: 4px 12px;
  border: 1px solid #555;
  border-radius: 4px;
  background: #3a3a3a;
  color: #fff;
  cursor: pointer;
  font-size: 12px;
}

.actions button:hover:not(:disabled) {
  background: #4a4a4a;
}

.actions button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.editor-container {
  flex: 1;
  overflow: hidden;
  min-height: 0;
}

.status-line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 12px;
  font-size: 11px;
  color: #aaa;
  background: #252526;
  border-top: 1px solid #333;
  font-family: ui-monospace, monospace;
}

.lang-label {
  color: #569cd6;
  font-weight: 600;
}

.output-panel {
  padding: 12px;
  background: #1e1e1e;
  border-top: 1px solid #444;
  max-height: 150px;
  overflow: auto;
}

.output-panel h4 {
  margin: 0 0 8px 0;
  color: #fff;
  font-size: 12px;
}

.output-panel pre {
  margin: 0;
  color: #0f0;
  font-size: 12px;
  font-family: monospace;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
