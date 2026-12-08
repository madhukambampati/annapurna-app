import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'partner', kind: 'server', x: 100, y: 190, labelKey: 'node.partner', noteKey: 'note.partner' },
      { id: 'hook', kind: 'api', x: 400, y: 70, labelKey: 'node.hook', noteKey: 'note.hook' },
      { id: 'queue', kind: 'checklist', x: 400, y: 310, labelKey: 'node.queue', noteKey: 'note.queue' },
      { id: 'app', kind: 'database', x: 700, y: 190, labelKey: 'node.app', noteKey: 'note.app' },
    ],
    connectors: [
      { id: 'partner-hook', from: 'partner', to: 'hook' },
      { id: 'partner-queue', from: 'partner', to: 'queue' },
      { id: 'hook-app', from: 'hook', to: 'app' },
      { id: 'queue-app', from: 'queue', to: 'app' },
    ],
    compact: { width: 360, height: 540, positions: { partner: { x: 180, y: 60 }, hook: { x: 90, y: 260 }, queue: { x: 270, y: 260 }, app: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'send', descriptionKey: 'step.send', whyKey: 'why.send', activeNodes: ["partner", "hook"], activeConnectors: ["partner-hook"], nodeNotes: { hook: 'n.send.hook' }, packets: [pk('send0', 'partner-hook', 'p.send.0', 'request', 'forward')] },
    { id: 'verify', descriptionKey: 'step.verify', whyKey: 'why.verify', activeNodes: ["partner", "queue"], activeConnectors: ["partner-queue"], nodeNotes: { queue: 'n.verify.queue' }, packets: [pk('verify0', 'partner-queue', 'p.verify.0', 'request', 'forward')] },
    { id: 'ack', descriptionKey: 'step.ack', whyKey: 'why.ack', activeNodes: ["hook", "app"], activeConnectors: ["hook-app"], nodeNotes: { app: 'n.ack.app' }, packets: [pk('ack0', 'hook-app', 'p.ack.0', 'response', 'reverse')] },
    { id: 'process', descriptionKey: 'step.process', whyKey: 'why.process', activeNodes: ["queue", "app"], activeConnectors: ["queue-app"], nodeNotes: { app: 'n.process.app' }, packets: [pk('process0', 'queue-app', 'p.process.0', 'request', 'forward')] },
  ],
};
