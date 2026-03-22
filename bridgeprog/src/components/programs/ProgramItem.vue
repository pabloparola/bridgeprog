<template>
  <div class="program-item" :class="{ selected }" @click="$emit('click')">
    <div class="program-info">
      <h4>{{ program.title }}</h4>
      <p v-if="program.description">{{ program.description }}</p>
      <span class="date">{{ formatDate(program.updatedAt) }}</span>
    </div>
    <button class="delete-btn" @click.stop="$emit('delete')" title="Eliminar">x</button>
  </div>
</template>

<script setup lang="ts">
import type { Program } from '../../types/exercise';

defineProps<{
  program: Program;
  selected?: boolean;
}>();

defineEmits<{
  (e: 'click'): void;
  (e: 'delete'): void;
}>();

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString();
}
</script>

<style scoped>
.program-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.program-item:hover {
  background: #f5f5f5;
}

.program-item.selected {
  border-color: #007bff;
  background: #e3f2fd;
}

.program-info h4 {
  margin: 0 0 4px 0;
  font-size: 13px;
}

.program-info p {
  margin: 0 0 4px 0;
  font-size: 11px;
  color: #666;
}

.program-info .date {
  font-size: 10px;
  color: #999;
}

.delete-btn {
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: #999;
  cursor: pointer;
  font-size: 14px;
}

.delete-btn:hover {
  background: #ffebee;
  color: #c62828;
}
</style>
