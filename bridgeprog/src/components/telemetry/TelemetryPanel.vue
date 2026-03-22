<template>
  <div class="telemetry-panel">
    <div class="panel-header">
      <h3>Telemetria</h3>
      <button @click="exportData" title="Exportar">Exportar</button>
    </div>
    <div class="metrics">
      <div class="metric">
        <span class="label">Eventos Totales</span>
        <span class="value">{{ metrics.totalEvents }}</span>
      </div>
      <div class="metric">
        <span class="label">Errores</span>
        <span class="value">{{ metrics.errors }}</span>
      </div>
    </div>
    <div class="actions-by-frame">
      <h4>Acciones por Frame</h4>
      <div v-for="(count, frame) in metrics.actionsByFrame" :key="frame" class="frame-stat">
        <span>{{ frame }}</span>
        <span>{{ count }}</span>
      </div>
    </div>
    <div class="events-list">
      <h4>Eventos Recientes</h4>
      <div v-for="event in recentEvents" :key="event.id" class="event-item">
        <span class="action">{{ event.action }}</span>
        <span class="time">{{ formatTime(event.timestamp) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useTelemetryStore } from '../../stores/telemetryStore';

const telemetryStore = useTelemetryStore();

const metrics = computed(() => telemetryStore.getMetrics());
const recentEvents = computed(() => telemetryStore.events.slice(-10).reverse());

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString();
}

function exportData() {
  const data = JSON.stringify(telemetryStore.events, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `telemetry-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<style scoped>
.telemetry-panel {
  background: white;
  border-left: 1px solid #ddd;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid #ddd;
}

.panel-header h3 {
  margin: 0;
  font-size: 14px;
}

.panel-header button {
  padding: 4px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  font-size: 12px;
}

.metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 12px;
  border-bottom: 1px solid #ddd;
}

.metric {
  text-align: center;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 4px;
}

.metric .label {
  display: block;
  font-size: 11px;
  color: #666;
}

.metric .value {
  display: block;
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.actions-by-frame,
.events-list {
  padding: 12px;
  border-bottom: 1px solid #ddd;
}

h4 {
  margin: 0 0 8px 0;
  font-size: 12px;
  color: #666;
}

.frame-stat {
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  font-size: 12px;
}

.events-list {
  flex: 1;
  overflow-y: auto;
}

.event-item {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  font-size: 11px;
  border-bottom: 1px solid #eee;
}

.event-item .action {
  color: #333;
}

.event-item .time {
  color: #999;
}
</style>
