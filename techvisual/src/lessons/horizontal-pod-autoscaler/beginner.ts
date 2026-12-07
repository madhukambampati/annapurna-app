import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a supermarket manager opening and closing tills.
 * Generated layout; strings live in content/horizontal-pod-autoscaler/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'shop', kind: 'person', x: 120, y: 200, labelKey: 'b.node.shop', quiet: true },
      { id: 'tills', kind: 'box', x: 360, y: 200, labelKey: 'b.node.tills', noteKey: 'b.n1', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'mgr', kind: 'person', x: 600, y: 200, labelKey: 'b.node.mgr', quiet: true },
    ],
    connectors: [
      { id: 'shop-tills', from: 'shop', to: 'tills', directed: true },
      { id: 'tills-mgr', from: 'tills', to: 'mgr', directed: true },
    ],
    compact: { width: 360, height: 310, positions: { shop: { x: 90, y: 70 }, tills: { x: 270, y: 70 }, mgr: { x: 270, y: 240 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['shop', 'tills'], activeConnectors: ['shop-tills'], packets: [{ id: 'p0_0', connectorId: 'shop-tills', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['tills'], activeConnectors: ['shop-tills'], packets: [{ id: 'p1_0', connectorId: 'shop-tills', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeStates: { tills: 'degraded' }, nodeNotes: { tills: 'b.n2' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['mgr'], activeConnectors: ['tills-mgr'], packets: [{ id: 'p2_0', connectorId: 'tills-mgr', direction: 'forward', tone: 'response', labelKey: 'b.p3' }] },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['mgr', 'tills'], activeConnectors: ['tills-mgr'], packets: [{ id: 'p3_0', connectorId: 'tills-mgr', direction: 'reverse', tone: 'request', labelKey: 'b.p4' }], nodeNotes: { mgr: 'b.n3' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['tills'], nodeStates: { tills: 'healthy' }, nodeNotes: { tills: 'b.n4' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['mgr', 'tills'], nodeNotes: { mgr: 'b.n5', tills: 'b.n6' } },
  ],
};
