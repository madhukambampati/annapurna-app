import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a standard plug that lets any appliance work in any socket.
 * Generated layout; strings live in content/model-context-protocol/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'you', kind: 'person', x: 120, y: 200, labelKey: 'b.node.you', quiet: true },
      { id: 'app', kind: 'box', x: 360, y: 200, labelKey: 'b.node.app', noteKey: 'b.n1', quiet: true },
      { id: 'kettle', kind: 'tool', x: 600, y: 200, labelKey: 'b.node.kettle', quiet: true },
    ],
    connectors: [
      { id: 'you-app', from: 'you', to: 'app', directed: true },
      { id: 'app-kettle', from: 'app', to: 'kettle', directed: true },
    ],
    compact: { width: 360, height: 310, positions: { you: { x: 90, y: 70 }, app: { x: 270, y: 70 }, kettle: { x: 270, y: 240 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['app', 'kettle'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['kettle', 'app'], activeConnectors: ['app-kettle'], packets: [{ id: 'p1_0', connectorId: 'app-kettle', direction: 'reverse', tone: 'response', labelKey: 'b.p1' }], nodeNotes: { app: 'b.n2' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['you', 'app'], activeConnectors: ['you-app'], packets: [{ id: 'p2_0', connectorId: 'you-app', direction: 'forward', tone: 'request', labelKey: 'b.p2' }] },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['app', 'you'], activeConnectors: ['you-app'], packets: [{ id: 'p3_0', connectorId: 'you-app', direction: 'reverse', tone: 'request', labelKey: 'b.p3' }], nodeNotes: { you: 'b.n3' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['app', 'kettle'], activeConnectors: ['app-kettle'], packets: [{ id: 'p4_0', connectorId: 'app-kettle', direction: 'forward', tone: 'request', labelKey: 'b.p4' }] },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['kettle', 'app', 'you'], activeConnectors: ['app-kettle', 'you-app'], packets: [{ id: 'p5_0', connectorId: 'app-kettle', direction: 'reverse', tone: 'response', labelKey: 'b.p5' }, { id: 'p5_1', connectorId: 'you-app', direction: 'reverse', tone: 'response', labelKey: 'b.p6' }] },
  ],
};
