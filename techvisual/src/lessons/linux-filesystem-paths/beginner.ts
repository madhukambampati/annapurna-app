import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a full postal address versus directions from where you stand.
 * Strings live in content/linux-filesystem-paths/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 270,
    tallNodes: true,
    nodes: [
      { id: 'door', kind: 'generic', x: 110, y: 70, labelKey: 'b.node.door', noteKey: 'b.n1', quiet: true },
      { id: 'room', kind: 'box', x: 360, y: 70, labelKey: 'b.node.room', noteKey: 'b.n2', quiet: true },
      { id: 'shelf', kind: 'book', x: 610, y: 70, labelKey: 'b.node.shelf', noteKey: 'b.n3', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'you', kind: 'person', x: 360, y: 200, labelKey: 'b.node.you', noteKey: 'b.n4', hidden: true, quiet: true },
    ],
    connectors: [
      { id: 'door-room', from: 'door', to: 'room', directed: true },
      { id: 'room-shelf', from: 'room', to: 'shelf', directed: true },
      { id: 'you-room', from: 'you', to: 'room', directed: true },
    ],
    compact: { width: 360, height: 300, positions: { door: { x: 90, y: 70 }, room: { x: 270, y: 70 }, shelf: { x: 270, y: 230 }, you: { x: 90, y: 230 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['door'] },
    {
      id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['door', 'room', 'shelf'], activeConnectors: ['door-room', 'room-shelf'],
      packets: [{ id: 'p1', connectorId: 'door-room', direction: 'forward', tone: 'request', labelKey: 'b.p1' }, { id: 'p2', connectorId: 'room-shelf', direction: 'forward', tone: 'request', labelKey: 'b.p2' }],
    },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['you', 'room'], activeConnectors: ['you-room'], nodeVisibility: { you: true } },
    {
      id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['room', 'shelf'], activeConnectors: ['room-shelf'],
      packets: [{ id: 'p3', connectorId: 'room-shelf', direction: 'forward', tone: 'request', labelKey: 'b.p3' }],
    },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['you', 'shelf'], nodeStates: { shelf: 'degraded' }, nodeNotes: { you: 'b.n5', shelf: 'b.n6' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['door', 'room', 'shelf'], activeConnectors: ['door-room', 'room-shelf'], nodeStates: { shelf: 'healthy' }, nodeNotes: { shelf: 'b.n3' } },
  ],
};
