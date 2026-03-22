<template>
  <div class="sync-indicator" :class="{ syncing: isSyncing, error: hasError }">
    <span class="icon">{{ statusIcon }}</span>
    <span class="text">{{ statusText }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  isSyncing: boolean;
  lastSyncTime: number | null;
  hasError?: boolean;
}>();

const statusIcon = computed(() => {
  if (props.hasError) return '⚠';
  if (props.isSyncing) return '↻';
  if (props.lastSyncTime) return '✓';
  return '○';
});

const statusText = computed(() => {
  if (props.hasError) return 'Error de sincronizacion';
  if (props.isSyncing) return 'Sincronizando...';
  if (props.lastSyncTime) {
    const seconds = Math.floor((Date.now() - props.lastSyncTime) / 1000);
    return `Sincronizado hace ${seconds}s`;
  }
  return 'Sin sincronizar';
});
</script>

<style scoped>
.sync-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 4px;
  background: #e8f5e9;
  color: #2e7d32;
  font-size: 12px;
}

.sync-indicator.syncing {
  background: #e3f2fd;
  color: #1565c0;
}

.sync-indicator.error {
  background: #ffebee;
  color: #c62828;
}

.icon {
  font-size: 14px;
}
</style>
