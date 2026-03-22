<template>
  <div class="flow-editor">
    <VueFlow
      v-model:nodes="nodes"
      v-model:edges="edges"
      :node-types="nodeTypes"
      :nodes-draggable="true"
      :nodes-connectable="true"
      :elements-selectable="true"
      :delete-key-code="deleteKeys"
      @connect="onConnect"
      @node-click="onNodeClick"
    >
      <Background pattern-color="#aaa" :gap="16" />
      <Controls />
      <MiniMap />
      <FlowSelectionActions />
    </VueFlow>
    <div class="toolbar">
      <button type="button" @click="addNode('start')" title="Agregar Inicio">+ Inicio</button>
      <button type="button" @click="addNode('end')" title="Agregar Fin">+ Fin</button>
      <button type="button" @click="addNode('process')" title="Agregar Proceso">+ Proceso</button>
      <button type="button" @click="addNode('decision')" title="Agregar Decisión">+ Decisión</button>
      <button type="button" @click="addNode('union')" title="Unión de ramas if / else">+ Unión</button>
      <button type="button" @click="addNode('loop')" title="Agregar Bucle">+ Bucle</button>
      <button type="button" @click="addNode('input')" title="Agregar Entrada">+ Entrada</button>
      <button type="button" @click="addNode('output')" title="Agregar Salida">+ Salida</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { markRaw, nextTick, ref, shallowRef, watch } from 'vue';
import type { Connection, Edge, NodeTypesObject } from '@vue-flow/core';
import type { FlowEdgeKind } from '../../types/ast';
import { VueFlow } from '@vue-flow/core';
import { Background } from '@vue-flow/background';
import { Controls } from '@vue-flow/controls';
import { MiniMap } from '@vue-flow/minimap';
import '@vue-flow/core/dist/style.css';
import '@vue-flow/core/dist/theme-default.css';
import '@vue-flow/controls/dist/style.css';
import '@vue-flow/minimap/dist/style.css';

import {
  StartNode,
  EndNode,
  ProcessNode,
  DecisionNode,
  LoopNode,
  MergeNode
} from './NodeTypes';
import FlowSelectionActions from './FlowSelectionActions.vue';
import { useEditorStore } from '../../stores/editorStore';
import { astToFlow, flowToAst, type FlowViewNode } from '../../utils/astFlowBridge';

const editorStore = useEditorStore();

/** Retroceso y Supr/Delete (Windows): el valor por defecto de Vue Flow solo escucha Backspace. */
const deleteKeys: string[] = ['Backspace', 'Delete'];

const emit = defineEmits(['update:nodes', 'update:edges', 'node-click']);

/**
 * Tipos de nodo personalizados. No usar las claves `input`/`output` de Vue Flow (tipos por defecto);
 * `entrada` y `salida` reutilizan ProcessNode (mismo aspecto que proceso en el plan MVP).
 */
const nodeTypes = {
  start: markRaw(StartNode),
  end: markRaw(EndNode),
  process: markRaw(ProcessNode),
  decision: markRaw(DecisionNode),
  loop: markRaw(LoopNode),
  union: markRaw(MergeNode),
  entrada: markRaw(ProcessNode),
  salida: markRaw(ProcessNode)
} as NodeTypesObject;

const { nodes: seedNodes, edges: seedEdges } = astToFlow(editorStore.ast);
const nodes = ref<FlowViewNode[]>(seedNodes);
const edges = shallowRef<Edge[]>(seedEdges as Edge[]);

/** Evita bucle: hidratar canvas desde store no debe disparar `flowToAst` → `setAST`. */
let isHydratingFromStore = false;

watch(
  () => editorStore.ast,
  (nextAst) => {
    isHydratingFromStore = true;
    const { nodes: n, edges: e } = astToFlow(nextAst);
    nodes.value = n;
    edges.value = e;
    void nextTick(() => {
      isHydratingFromStore = false;
    });
  },
  { deep: true }
);

watch(
  [nodes, () => edges.value],
  () => {
    if (isHydratingFromStore) return;
    editorStore.setAST(flowToAst(nodes.value, edges.value as Parameters<typeof flowToAst>[1]));
  },
  { deep: true }
);

const labels: Record<
  'start' | 'end' | 'process' | 'decision' | 'loop' | 'input' | 'output' | 'union',
  string
> = {
  start: 'Inicio',
  end: 'Fin',
  process: 'Proceso',
  decision: 'Decisión',
  loop: 'Bucle',
  input: 'Entrada',
  output: 'Salida',
  union: ''
};

function nextNodePosition(): { x: number; y: number } {
  const n = nodes.value.length;
  const col = n % 3;
  const row = Math.floor(n / 3);
  return { x: 100 + col * 200, y: 60 + row * 130 };
}

function onConnect(c: Connection) {
  if (!c.source || !c.target) return;
  const src = nodes.value.find((n) => n.id === c.source);
  let kind: FlowEdgeKind = 'sequential';
  const outSources = edges.value as unknown as { source: string }[];
  const countOut = (sid: string) => outSources.filter((e) => e.source === sid).length;
  const h = c.sourceHandle ?? '';
  if (src?.type === 'decision') {
    if (h === 'source-si') kind = 'branch_true';
    else if (h === 'source-no') kind = 'branch_false';
    else kind = countOut(c.source) === 0 ? 'branch_true' : 'branch_false';
  } else if (src?.type === 'loop') {
    if (h === 'source-cuerpo') kind = 'loop_body';
    else if (h === 'source-salir') kind = 'loop_exit';
    else kind = countOut(c.source) === 0 ? 'loop_body' : 'loop_exit';
  }
  const newEdge: Edge = {
    id: `e-${c.source}-${c.target}-${crypto.randomUUID().slice(0, 8)}`,
    source: c.source,
    target: c.target,
    sourceHandle: c.sourceHandle ?? undefined,
    data: { kind }
  };
  edges.value = [...edges.value, newEdge];
}

function addNode(
  kind: 'start' | 'end' | 'process' | 'decision' | 'loop' | 'input' | 'output' | 'union'
) {
  const id = crypto.randomUUID();
  const flowType =
    kind === 'input' ? 'entrada' : kind === 'output' ? 'salida' : kind;
  const pos = nextNodePosition();
  const newNode: FlowViewNode = {
    id,
    type: flowType,
    position: pos,
    data: { label: labels[kind] },
    ...(kind === 'start' || kind === 'end' ? { deletable: false as const } : {})
  };
  nodes.value.push(newNode);
  emit('update:nodes', nodes.value);
}

function onNodeClick(event: unknown) {
  emit('node-click', event);
}
</script>

<style scoped>
.flow-editor {
  width: 100%;
  height: 100%;
  position: relative;
  background: #fafafa;
}

.toolbar {
  position: absolute;
  bottom: 10px;
  left: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  z-index: 5;
}

.toolbar button {
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  font-size: 12px;
}

.toolbar button:hover {
  background: #f0f0f0;
}
</style>
