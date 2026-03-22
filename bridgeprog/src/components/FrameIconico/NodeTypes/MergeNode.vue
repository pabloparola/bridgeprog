<script setup lang="ts">
import { Handle, Position } from '@vue-flow/core';

defineProps<{
  data: { label: string };
  selected?: boolean;
}>();
</script>

<template>
  <div class="bp-node bp-node--merge" :class="{ 'bp-node--selected': selected }">
    <Handle id="target" class="bp-handle bp-handle--target" type="target" :position="Position.Top" connectable />
    <div class="bp-merge__body" title="Unión: aquí convergen las ramas Sí y No (if / else)">
      <span class="bp-merge__icon">⊔</span>
      <span class="bp-merge__text">Unión</span>
    </div>
    <Handle id="source" class="bp-handle bp-handle--source" type="source" :position="Position.Bottom" connectable />
  </div>
</template>

<style scoped>
.bp-node {
  position: relative;
}

.bp-node--merge .bp-merge__body {
  min-width: 72px;
  padding: 8px 10px;
  border-radius: 999px;
  background: linear-gradient(180deg, #f1f5f9, #e2e8f0);
  border: 2px solid #64748b;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
}

.bp-merge__icon {
  font-size: 16px;
  line-height: 1;
  color: #475569;
}

.bp-merge__text {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #334155;
  text-transform: uppercase;
}

.bp-node--selected .bp-merge__body {
  outline: 2px solid #fbbf24;
  outline-offset: 3px;
}

.bp-handle {
  z-index: 2;
  width: 10px;
  height: 10px;
  background: #64748b;
  border: 2px solid #fff;
}
</style>
