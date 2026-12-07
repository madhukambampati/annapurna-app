import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a smoke alarm that goes off at random.
 * Generated layout; strings live in content/flaky-tests/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'steam', kind: 'box', x: 120, y: 70, labelKey: 'b.node.steam', quiet: true },
      { id: 'toast', kind: 'box', x: 120, y: 330, labelKey: 'b.node.toast', quiet: true },
      { id: 'alarm', kind: 'test', x: 360, y: 200, labelKey: 'b.node.alarm', stateLabelKeys: { healthy: 'b.s1', degraded: 'b.s2' }, quiet: true },
      { id: 'family', kind: 'person', x: 600, y: 200, labelKey: 'b.node.family', noteKey: 'b.n1', quiet: true },
    ],
    connectors: [
      { id: 'steam-alarm', from: 'steam', to: 'alarm', directed: true },
      { id: 'toast-alarm', from: 'toast', to: 'alarm', directed: true },
      { id: 'alarm-family', from: 'alarm', to: 'family', directed: true },
    ],
    compact: { width: 360, height: 480, positions: { steam: { x: 90, y: 70 }, toast: { x: 270, y: 70 }, alarm: { x: 180, y: 240 }, family: { x: 180, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['alarm', 'family'], activeConnectors: ['alarm-family'], packets: [{ id: 'p0_0', connectorId: 'alarm-family', direction: 'forward', tone: 'error', labelKey: 'b.p1' }], nodeStates: { alarm: 'degraded' } },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['family'], nodeNotes: { family: 'b.n2' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['steam', 'alarm'], activeConnectors: ['steam-alarm'], packets: [{ id: 'p2_0', connectorId: 'steam-alarm', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeNotes: { steam: 'b.n3' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['alarm'], nodeStates: { alarm: 'healthy' }, nodeNotes: { alarm: 'b.n4' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['toast', 'alarm'], activeConnectors: ['toast-alarm'], packets: [{ id: 'p4_0', connectorId: 'toast-alarm', direction: 'forward', tone: 'request', labelKey: 'b.p3' }], nodeStates: { alarm: 'degraded' }, nodeNotes: { toast: 'b.n5' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['alarm', 'family'], nodeStates: { alarm: 'healthy' }, nodeNotes: { toast: 'b.n6', family: 'b.n7' } },
  ],
};
