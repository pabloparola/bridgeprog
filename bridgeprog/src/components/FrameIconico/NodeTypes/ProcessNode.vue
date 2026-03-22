<script setup lang="ts">
import { Handle, Position } from '@vue-flow/core';

defineProps<{
  data: { label: string };
  selected?: boolean;
}>();
</script>

<template>
  <div class="bp-node bp-node--process" :class="{ 'bp-node--selected': selected }">
    <Handle id="target" class="bp-handle" type="target" :position="Position.Top" connectable />
    <div class="bp-node__body">{{ data.label }}</div>
    <Handle id="source" class="bp-handle" type="source" :position="Position.Bottom" connectable />
  </div>
</template>

<style scoped>
.bp-node {
  position: relative;
}

.bp-node--process .bp-node__body {
  min-width: 120px;
  max-width: 220px;
  padding: 10px 12px;
  border-radius: 6px;
  background: #fff;
  border: 2px solid #2563eb;
  color: #1e3a8a;
  font-size: 12px;
  line-height: 1.35;
  text-align: center;
  box-shadow: 0 1px 4px rgba(37, 99, 235, 0.2);
}

.bp-node--selected .bp-node__body {
  outline: 2px solid #fbbf24;
  outline-offset: 2px;
}

.bp-handle {
  z-index: 2;
  width: 10px;
  height: 10px;
  background: #2563eb;
  border: 2px solid #fff;
}
</style>
