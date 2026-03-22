<template>
  <div class="pseudocode-editor">
    <div class="editor-header">
      <h3>Pseudocódigo</h3>
      <div class="actions">
        <button type="button" @click="onFormat" title="Quitar espacios finales y newline al final">
          Formatear
        </button>
      </div>
    </div>
    <div ref="editorContainer" class="editor-container"></div>
    <div class="status-line" aria-live="polite">
      <span class="lang-label">BIG BANG</span>
      <span class="cursor-pos">Línea {{ cursorLine }}, col {{ cursorCol }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue';
import { EditorView } from 'codemirror';
import { EditorState, type Extension } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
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
import { bigBang } from './bigBangLanguage';

const LINE_WRAP = false;
const TAB_SIZE = 4;

const props = defineProps<{
  modelValue: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const editorContainer = ref<HTMLElement | null>(null);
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

function buildExtensions(): Extension[] {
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
    bigBang(),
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

function getDocText(): string {
  return editor?.state.doc.toString() ?? props.modelValue;
}

/** Quita espacios/tabs al final de cada línea y garantiza un salto de línea final. */
function formatBigBangMinimal(text: string): string {
  const lines = text.split(/\r?\n/);
  const trimmed = lines.map((line) => line.replace(/[ \t]+$/g, ''));
  let out = trimmed.join('\n');
  if (out.length === 0 || !out.endsWith('\n')) {
    out += '\n';
  }
  return out;
}

function onFormat() {
  const next = formatBigBangMinimal(getDocText());
  if (!editor) return;
  if (next === editor.state.doc.toString()) return;
  editor.dispatch({
    changes: { from: 0, to: editor.state.doc.length, insert: next }
  });
  emit('update:modelValue', next);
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
</script>

<style scoped>
.pseudocode-editor {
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

.actions button:hover {
  background: #4a4a4a;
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
</style>
