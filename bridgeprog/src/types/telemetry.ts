export interface TelemetryEvent {
  id: string;
  timestamp: number;
  userId: string;
  sessionId: string;
  action: string;
  details: Record<string, unknown>;
  frame?: 'iconico' | 'intermedio' | 'simbolico';
}

export interface TelemetryMetrics {
  totalEvents: number;
  actionsByFrame: Record<string, number>;
  timeByFrame: Record<string, number>;
  errors: number;
}
