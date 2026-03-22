<script setup lang="ts">
import { computed } from 'vue';
import { Panel, useVueFlow } from '@vue-flow/core';

const { getSelectedNodes, getSelectedEdges, removeNodes, removeEdges } = useVueFlow();

const canDelete = computed(() => {
  const nodes = getSelectedNodes.value;
  const hasDeletableNode = nodes.some((n) => n.deletable !== false);
  return hasDeletableNode || getSelectedEdges.value.length > 0;
});

function deleteSelection() {
  removeNodes(getSelectedNodes.value);
  removeEdges(getSelectedEdges.value);
}
</script>

<template>
  <Panel position="top-right">
    <div class="bp-flow-actions">
      <button
        type="button"
        class="bp-flow-actions__btn"
        :disabled="!canDelete"
        title="Quita nodos o flechas seleccionados (Retroceso o Supr)"
        @click="deleteSelection"
      >
        Eliminar selección
      </button>
    </div>
  </Panel>
</template>

<style scoped>
.bp-flow-actions {
  margin: 8px;
}

.bp-flow-actions__btn {
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #fff;
  font-size: 12px;
  font-weight: 500;
  color: #1e293b;
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
}

.bp-flow-actions__btn:hover:not(:disabled) {
  background: #f8fafc;
  border-color: #94a3b8;
}

.bp-flow-actions__btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
