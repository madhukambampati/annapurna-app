import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'events', kind: 'api', x: 100, y: 190, labelKey: 'node.events', noteKey: 'note.events' },
      { id: 'batch', kind: 'server', x: 400, y: 70, labelKey: 'node.batch', noteKey: 'note.batch' },
      { id: 'stream', kind: 'server', x: 400, y: 310, labelKey: 'node.stream', noteKey: 'note.stream' },
      { id: 'wh', kind: 'database', x: 700, y: 190, labelKey: 'node.wh', noteKey: 'note.wh' },
    ],
    connectors: [
      { id: 'events-batch', from: 'events', to: 'batch' },
      { id: 'events-stream', from: 'events', to: 'stream' },
      { id: 'batch-wh', from: 'batch', to: 'wh' },
      { id: 'stream-wh', from: 'stream', to: 'wh' },
    ],
    compact: { width: 360, height: 540, positions: { events: { x: 180, y: 60 }, batch: { x: 90, y: 260 }, stream: { x: 270, y: 260 }, wh: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'batch', descriptionKey: 'step.batch', whyKey: 'why.batch', activeNodes: ["events", "batch", "wh"], activeConnectors: ["events-batch", "batch-wh"], nodeNotes: { batch: 'n.batch.batch' }, packets: [pk('batch0', 'events-batch', 'p.batch.0', 'request', 'forward'), pk('batch1', 'batch-wh', 'p.batch.1', 'request', 'forward')] },
    { id: 'stream', descriptionKey: 'step.stream', whyKey: 'why.stream', activeNodes: ["events", "stream"], activeConnectors: ["events-stream"], nodeNotes: { stream: 'n.stream.stream' }, packets: [pk('stream0', 'events-stream', 'p.stream.0', 'request', 'forward')] },
    { id: 'window', descriptionKey: 'step.window', whyKey: 'why.window', activeNodes: ["stream"], activeConnectors: [], nodeNotes: { stream: 'n.window.stream' } },
    { id: 'watermark', descriptionKey: 'step.watermark', whyKey: 'why.watermark', activeNodes: ["stream", "wh"], activeConnectors: ["stream-wh"], nodeNotes: { wh: 'n.watermark.wh' }, packets: [pk('watermark0', 'stream-wh', 'p.watermark.0', 'request', 'forward')] },
  ],
};
