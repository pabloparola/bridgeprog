<script setup lang="ts">
import { Handle, Position } from '@vue-flow/core';

defineProps<{
  data: { label: string };
  selected?: boolean;
}>();
</script>

<template>
  <div class="bp-node bp-node--loop" :class="{ 'bp-node--selected': selected }">
    <Handle id="target" class="bp-handle bp-handle--in" type="target" :position="Position.Top" connectable />
    <div class="bp-node__body">{{ data.label }}</div>
    <div class="bp-node__branch-labels" aria-hidden="true">
      <span class="bp-branch bp-branch--body">Cuerpo</span>
      <span class="bp-branch bp-branch--exit">Salir</span>
    </div>
    <Handle
      id="source-cuerpo"
      class="bp-handle bp-handle--cuerpo"
      type="source"
      :position="Position.Bottom"
      connectable
      :style="{ left: '18%' }"
    />
    <Handle
      id="source-salir"
      class="bp-handle bp-handle--salir"
      type="source"
      :position="Position.Bottom"
      connectable
      :style="{ left: '82%' }"
    />
  </div>
</template>

<style scoped>
.bp-node {
  position: relative;
  padding-bottom: 16px;
}

.bp-node--loop .bp-node__body {
  min-width: 120px;
  max-width: 220px;
  padding: 10px 12px;
  border-radius: 8px;
  background: #faf5ff;
  border: 2px dashed #7c3aed;
  color: #5b21b6;
  font-size: 12px;
  line-height: 1.35;
  text-align: center;
  box-shadow: 0 1px 4px rgba(124, 58, 237, 0.15);
}

.bp-node__branch-labels {
  display: flex;
  justify-content: space-between;
  width: 100%;
  max-width: 220px;
  margin: 4px auto 0;
  padding: 0 4px;
  pointer-events: none;
}

.bp-branch {
  font-size: 9px;
  font-weight: 700;
  color: #6d28d9;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.bp-node--selected .bp-node__body {
  outline: 2px solid #fbbf24;
  outline-offset: 2px;
}

.bp-handle {
  z-index: 2;
  width: 10px;
  height: 10px;
  background: #7c3aed;
  border: 2px solid #fff;
}

.bp-handle--cuerpo {
  background: #7c3aed;
}

.bp-handle--salir {
  background: #a78bfa;
}
</style>
