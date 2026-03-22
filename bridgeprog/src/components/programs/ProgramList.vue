<template>
  <div class="program-list">
    <div class="list-header">
      <h3>Programas</h3>
      <button @click="$emit('create')" title="Nuevo Programa">+</button>
    </div>
    <div class="list-content">
      <ProgramItem
        v-for="program in programs"
        :key="program.id"
        :program="program"
        :selected="program.id === selectedId"
        @click="$emit('select', program)"
        @delete="$emit('delete', program.id)"
      />
      <div v-if="programs.length === 0" class="empty-state">
        No hay programas guardados
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Program } from '../../types/exercise';
import ProgramItem from './ProgramItem.vue';

defineProps<{
  programs: Program[];
  selectedId?: string;
}>();

defineEmits<{
  (e: 'select', program: Program): void;
  (e: 'create'): void;
  (e: 'delete', id: string): void;
}>();
</script>

<style scoped>
.program-list {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: white;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid #ddd;
}

.list-header h3 {
  margin: 0;
  font-size: 14px;
}

.list-header button {
  width: 28px;
  height: 28px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: #007bff;
  color: white;
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
}

.list-content {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.empty-state {
  text-align: center;
  padding: 24px;
  color: #999;
  font-size: 12px;
}
</style>
