<script setup lang="ts">
import { Handle, Position } from '@vue-flow/core';

defineProps<{
  data: { label: string };
  selected?: boolean;
}>();
</script>

<template>
  <div class="bp-node bp-node--start" :class="{ 'bp-node--selected': selected }">
    <div class="bp-node__body">{{ data.label }}</div>
    <Handle id="source" class="bp-handle" type="source" :position="Position.Bottom" connectable />
  </div>
</template>

<style scoped>
.bp-node {
  position: relative;
}

.bp-node--start .bp-node__body {
  min-width: 88px;
  padding: 10px 16px;
  border-radius: 999px;
  background: linear-gradient(145deg, #0d9488, #0f766e);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  text-align: center;
  box-shadow: 0 2px 8px rgba(15, 118, 110, 0.35);
}

.bp-node--selected .bp-node__body {
  outline: 2px solid #fbbf24;
  outline-offset: 2px;
}

.bp-handle {
  z-index: 2;
  width: 10px;
  height: 10px;
  background: #0f766e;
  border: 2px solid #fff;
}
</style>
