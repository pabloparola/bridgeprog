<template>
  <div class="toolbar">
    <div class="toolbar-group">
      <button @click="$emit('new')" title="Nuevo">Nuevo</button>
      <button @click="$emit('open')" title="Abrir">Abrir</button>
      <button @click="$emit('save')" title="Guardar">Guardar</button>
    </div>
    <div class="toolbar-group">
      <button @click="$emit('undo')" title="Deshacer">Deshacer</button>
      <button @click="$emit('redo')" title="Rehacer">Rehacer</button>
    </div>
    <div class="toolbar-group">
      <button @click="$emit('sync')" title="Sincronizar">Sincronizar</button>
    </div>
    <div class="toolbar-spacer"></div>
    <div class="toolbar-group">
      <button @click="$emit('telemetry')" title="Telemetria">Telemetria</button>
      <button @click="$emit('settings')" title="Configuracion">Config</button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineEmits<{
  (e: 'new'): void;
  (e: 'open'): void;
  (e: 'save'): void;
  (e: 'undo'): void;
  (e: 'redo'): void;
  (e: 'sync'): void;
  (e: 'telemetry'): void;
  (e: 'settings'): void;
}>();
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 16px;
  background: #f5f5f5;
  border-bottom: 1px solid #ddd;
}

.toolbar-group {
  display: flex;
  gap: 4px;
}

.toolbar button {
  padding: 6px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  font-size: 12px;
  transition: background 0.2s;
}

.toolbar button:hover {
  background: #e0e0e0;
}

.toolbar-spacer {
  flex: 1;
}
</style>
