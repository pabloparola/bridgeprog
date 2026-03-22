import { useTelemetryStore } from '../stores/telemetryStore';

export function useTelemetry() {
  const telemetryStore = useTelemetryStore();

  function trackAction(action: string, details: Record<string, unknown> = {}, frame?: 'iconico' | 'intermedio' | 'simbolico') {
    telemetryStore.trackEvent(action, details, frame);
  }

  function trackEdit(content: string, frame: 'iconico' | 'intermedio' | 'simbolico') {
    trackAction('edit', { contentLength: content.length }, frame);
  }

  function trackNodeAdd(nodeType: string) {
    trackAction('node_add', { nodeType }, 'iconico');
  }

  function trackNodeDelete(nodeId: string) {
    trackAction('node_delete', { nodeId }, 'iconico');
  }

  function trackSync(source: string, target: string) {
    trackAction('sync', { source, target });
  }

  function getMetrics() {
    return telemetryStore.getMetrics();
  }

  function exportEvents() {
    return telemetryStore.events;
  }

  function clearTelemetry() {
    telemetryStore.clearEvents();
  }

  return {
    trackAction,
    trackEdit,
    trackNodeAdd,
    trackNodeDelete,
    trackSync,
    getMetrics,
    exportEvents,
    clearTelemetry
  };
}
