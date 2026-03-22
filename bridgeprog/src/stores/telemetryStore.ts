import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { TelemetryEvent, TelemetryMetrics } from '../types/telemetry';

export const useTelemetryStore = defineStore('telemetry', () => {
  const events = ref<TelemetryEvent[]>([]);
  const sessionId = ref<string>(crypto.randomUUID());
  const isRecording = ref(true);

  function trackEvent(action: string, details: Record<string, unknown> = {}, frame?: 'iconico' | 'intermedio' | 'simbolico') {
    if (!isRecording.value) return;

    const event: TelemetryEvent = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      userId: 'anonymous',
      sessionId: sessionId.value,
      action,
      details,
      frame
    };

    events.value.push(event);
  }

  function getMetrics(): TelemetryMetrics {
    const metrics: TelemetryMetrics = {
      totalEvents: events.value.length,
      actionsByFrame: {},
      timeByFrame: {},
      errors: 0
    };

    events.value.forEach(event => {
      if (event.frame) {
        metrics.actionsByFrame[event.frame] = (metrics.actionsByFrame[event.frame] || 0) + 1;
      }
      if (event.action.includes('error')) {
        metrics.errors++;
      }
    });

    return metrics;
  }

  function clearEvents() {
    events.value = [];
  }

  return {
    events,
    sessionId,
    isRecording,
    trackEvent,
    getMetrics,
    clearEvents
  };
});
