import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a company's front desk and a phone extension that always reaches someone.
 * Generated layout; strings live in content/services-ingress/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'visitor', kind: 'person', x: 120, y: 70, labelKey: 'b.node.visitor', quiet: true },
      { id: 'desk', kind: 'person', x: 360, y: 70, labelKey: 'b.node.desk', quiet: true },
      { id: 'ext', kind: 'box', x: 600, y: 70, labelKey: 'b.node.ext', quiet: true },
      { id: 'a1', kind: 'person', x: 600, y: 320, labelKey: 'b.node.a1', stateLabelKeys: { healthy: 'b.s1' }, quiet: true },
      { id: 'a2', kind: 'person', x: 360, y: 320, labelKey: 'b.node.a2', stateLabelKeys: { healthy: 'b.s1', down: 'b.s2' }, quiet: true },
    ],
    connectors: [
      { id: 'visitor-desk', from: 'visitor', to: 'desk', directed: true },
      { id: 'desk-ext', from: 'desk', to: 'ext', directed: true },
      { id: 'ext-a1', from: 'ext', to: 'a1', directed: true },
      { id: 'ext-a2', from: 'ext', to: 'a2', directed: true },
    ],
    compact: { width: 360, height: 480, positions: { visitor: { x: 90, y: 70 }, desk: { x: 270, y: 70 }, ext: { x: 270, y: 240 }, a1: { x: 90, y: 240 }, a2: { x: 270, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['visitor', 'desk'], activeConnectors: ['visitor-desk'], packets: [{ id: 'p0_0', connectorId: 'visitor-desk', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['desk', 'ext'], activeConnectors: ['desk-ext'], packets: [{ id: 'p1_0', connectorId: 'desk-ext', direction: 'forward', tone: 'request', labelKey: 'b.p2' }] },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['ext', 'a2'], activeConnectors: ['ext-a2'], packets: [{ id: 'p2_0', connectorId: 'ext-a2', direction: 'forward', tone: 'request', labelKey: 'b.p3' }] },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['a2', 'ext', 'a1'], activeConnectors: ['ext-a1'], packets: [{ id: 'p3_0', connectorId: 'ext-a1', direction: 'forward', tone: 'request', labelKey: 'b.p3' }], nodeStates: { a2: 'down' } },
  ],
};
