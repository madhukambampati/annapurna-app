import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a reception desk that knows the way to every office.
 * Generated layout; strings live in content/playwright-page-objects/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'visitor', kind: 'person', x: 120, y: 200, labelKey: 'b.node.visitor', quiet: true },
      { id: 'desk', kind: 'person', x: 360, y: 200, labelKey: 'b.node.desk', noteKey: 'b.n1', quiet: true },
      { id: 'door', kind: 'box', x: 600, y: 200, labelKey: 'b.node.door', noteKey: 'b.n2', quiet: true },
    ],
    connectors: [
      { id: 'visitor-desk', from: 'visitor', to: 'desk', directed: true },
      { id: 'desk-door', from: 'desk', to: 'door', directed: true },
    ],
    compact: { width: 360, height: 310, positions: { visitor: { x: 90, y: 70 }, desk: { x: 270, y: 70 }, door: { x: 270, y: 240 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['visitor', 'desk'], activeConnectors: ['visitor-desk'], packets: [{ id: 'p0_0', connectorId: 'visitor-desk', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['desk', 'door'], activeConnectors: ['desk-door'], packets: [{ id: 'p1_0', connectorId: 'desk-door', direction: 'forward', tone: 'request', labelKey: 'b.p2' }] },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['desk', 'door'], nodeNotes: { desk: 'b.n3' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['visitor'], nodeNotes: { visitor: 'b.n4' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['desk', 'door'], nodeNotes: { desk: 'b.n5', door: 'b.n6' } },
  ],
};
