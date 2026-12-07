import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a bakery chain with ovens in three buildings.
 * Generated layout; strings live in content/regions-availability-zones/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'cust', kind: 'person', x: 360, y: 70, labelKey: 'b.node.cust', quiet: true },
      { id: 'b1', kind: 'box', x: 120, y: 320, labelKey: 'b.node.b1', stateLabelKeys: { healthy: 'b.s1', down: 'b.s2' }, quiet: true },
      { id: 'b2', kind: 'box', x: 360, y: 320, labelKey: 'b.node.b2', stateLabelKeys: { healthy: 'b.s1' }, quiet: true },
      { id: 'b3', kind: 'box', x: 600, y: 320, labelKey: 'b.node.b3', stateLabelKeys: { healthy: 'b.s1' }, quiet: true },
    ],
    connectors: [
      { id: 'cust-b1', from: 'cust', to: 'b1', directed: true },
      { id: 'cust-b2', from: 'cust', to: 'b2', directed: true },
      { id: 'cust-b3', from: 'cust', to: 'b3', directed: true },
    ],
    compact: { width: 360, height: 480, positions: { cust: { x: 90, y: 240 }, b1: { x: 270, y: 70 }, b2: { x: 270, y: 240 }, b3: { x: 270, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['cust', 'b1', 'b2', 'b3'], activeConnectors: ['cust-b1', 'cust-b2', 'cust-b3'], packets: [{ id: 'p0_0', connectorId: 'cust-b1', direction: 'forward', tone: 'request', labelKey: 'b.p1' }, { id: 'p0_1', connectorId: 'cust-b2', direction: 'forward', tone: 'request', labelKey: 'b.p1' }, { id: 'p0_2', connectorId: 'cust-b3', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['b1'], nodeStates: { b1: 'down' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['cust', 'b2', 'b3'], activeConnectors: ['cust-b2', 'cust-b3'], packets: [{ id: 'p2_0', connectorId: 'cust-b2', direction: 'forward', tone: 'request', labelKey: 'b.p1' }, { id: 'p2_1', connectorId: 'cust-b3', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { b2: 'b.n1', b3: 'b.n1' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['b2', 'b3'], nodeNotes: { b2: 'b.n2', b3: 'b.n2' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['cust'], nodeNotes: { cust: 'b.n3' } },
  ],
};
