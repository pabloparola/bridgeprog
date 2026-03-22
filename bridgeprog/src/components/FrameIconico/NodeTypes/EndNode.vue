<script setup lang="ts">
import { Handle, Position } from '@vue-flow/core';

defineProps<{
  data: { label: string };
  selected?: boolean;
}>();
</script>

<template>
  <div class="bp-node bp-node--end" :class="{ 'bp-node--selected': selected }">
    <Handle id="target" class="bp-handle" type="target" :position="Position.Top" connectable />
    <div class="bp-node__body">{{ data.label }}</div>
  </div>
</template>

<style scoped>
.bp-node {
  position: relative;
}

.bp-node--end .bp-node__body {
  min-width: 88px;
  padding: 10px 16px;
  border-radius: 999px;
  background: linear-gradient(145deg, #64748b, #475569);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  text-align: center;
  box-shadow: 0 2px 8px rgba(71, 85, 105, 0.35);
}

.bp-node--selected .bp-node__body {
  outline: 2px solid #fbbf24;
  outline-offset: 2px;
}

.bp-handle {
  z-index: 2;
  width: 10px;
  height: 10px;
  background: #475569;
  border: 2px solid #fff;
}
</style>
