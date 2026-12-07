import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a bank with one queue and several counters.
 * Generated layout; strings live in content/load-balancing/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'cust', kind: 'person', x: 120, y: 70, labelKey: 'b.node.cust', noteKey: 'b.n1', quiet: true },
      { id: 'guide', kind: 'person', x: 360, y: 70, labelKey: 'b.node.guide', quiet: true },
      { id: 'k1', kind: 'box', x: 120, y: 320, labelKey: 'b.node.k1', stateLabelKeys: { healthy: 'b.s1' }, quiet: true },
      { id: 'k2', kind: 'box', x: 360, y: 320, labelKey: 'b.node.k2', stateLabelKeys: { healthy: 'b.s1', down: 'b.s2' }, quiet: true },
      { id: 'k3', kind: 'box', x: 600, y: 320, labelKey: 'b.node.k3', stateLabelKeys: { healthy: 'b.s1' }, quiet: true },
    ],
    connectors: [
      { id: 'cust-guide', from: 'cust', to: 'guide', directed: true },
      { id: 'guide-k1', from: 'guide', to: 'k1', directed: true },
      { id: 'guide-k2', from: 'guide', to: 'k2', directed: true },
      { id: 'guide-k3', from: 'guide', to: 'k3', directed: true },
    ],
    compact: { width: 360, height: 480, positions: { cust: { x: 90, y: 70 }, guide: { x: 90, y: 240 }, k1: { x: 270, y: 70 }, k2: { x: 270, y: 240 }, k3: { x: 270, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['cust', 'guide'], activeConnectors: ['cust-guide'], packets: [{ id: 'p0_0', connectorId: 'cust-guide', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['guide', 'k1', 'k2', 'k3'], activeConnectors: ['guide-k1', 'guide-k2', 'guide-k3'], packets: [{ id: 'p1_0', connectorId: 'guide-k1', direction: 'forward', tone: 'request', labelKey: 'b.p2' }, { id: 'p1_1', connectorId: 'guide-k2', direction: 'forward', tone: 'request', labelKey: 'b.p2' }, { id: 'p1_2', connectorId: 'guide-k3', direction: 'forward', tone: 'request', labelKey: 'b.p2' }] },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['k2'], nodeStates: { k2: 'down' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['guide', 'k1', 'k3'], activeConnectors: ['guide-k1', 'guide-k3'], packets: [{ id: 'p3_0', connectorId: 'guide-k1', direction: 'forward', tone: 'request', labelKey: 'b.p2' }, { id: 'p3_1', connectorId: 'guide-k3', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeNotes: { guide: 'b.n2' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['k2', 'guide'], activeConnectors: ['guide-k2'], packets: [{ id: 'p4_0', connectorId: 'guide-k2', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeStates: { k2: 'healthy' }, nodeNotes: { guide: null } },
  ],
};
