import type { DiagramConfig } from '../../engine';

/**
 * Simple view: an architect's drawing, a site inventory and a building crew.
 * Generated layout; strings live in content/terraform-plan-apply/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'drawing', kind: 'file', x: 120, y: 70, labelKey: 'b.node.drawing', noteKey: 'b.n1', quiet: true },
      { id: 'inv', kind: 'checklist', x: 120, y: 330, labelKey: 'b.node.inv', noteKey: 'b.n2', quiet: true },
      { id: 'crew', kind: 'person', x: 360, y: 200, labelKey: 'b.node.crew', quiet: true },
      { id: 'house', kind: 'box', x: 600, y: 70, labelKey: 'b.node.house', noteKey: 'b.n2', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'you', kind: 'person', x: 600, y: 330, labelKey: 'b.node.you', quiet: true },
    ],
    connectors: [
      { id: 'drawing-crew', from: 'drawing', to: 'crew', directed: true },
      { id: 'inv-crew', from: 'inv', to: 'crew', directed: true },
      { id: 'crew-house', from: 'crew', to: 'house', directed: true },
      { id: 'crew-you', from: 'crew', to: 'you', directed: true },
    ],
    compact: { width: 360, height: 480, positions: { drawing: { x: 90, y: 70 }, inv: { x: 270, y: 70 }, crew: { x: 180, y: 240 }, house: { x: 90, y: 410 }, you: { x: 270, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['drawing'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['crew', 'drawing', 'inv'], activeConnectors: ['drawing-crew', 'inv-crew'], packets: [{ id: 'p1_0', connectorId: 'drawing-crew', direction: 'forward', tone: 'request', labelKey: 'b.p1' }, { id: 'p1_1', connectorId: 'inv-crew', direction: 'forward', tone: 'request', labelKey: 'b.p2' }] },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['crew', 'house'], activeConnectors: ['crew-house'], packets: [{ id: 'p2_0', connectorId: 'crew-house', direction: 'forward', tone: 'request', labelKey: 'b.p3' }] },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['crew', 'you'], activeConnectors: ['crew-you'], packets: [{ id: 'p3_0', connectorId: 'crew-you', direction: 'forward', tone: 'request', labelKey: 'b.p4' }], nodeNotes: { you: 'b.n3' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['crew', 'house', 'inv'], activeConnectors: ['crew-house', 'inv-crew'], packets: [{ id: 'p4_0', connectorId: 'crew-house', direction: 'forward', tone: 'request', labelKey: 'b.p5' }, { id: 'p4_1', connectorId: 'inv-crew', direction: 'reverse', tone: 'request', labelKey: 'b.p6' }], nodeNotes: { house: 'b.n1', inv: 'b.n1' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['house', 'crew'], nodeStates: { house: 'degraded' }, nodeNotes: { house: 'b.n2' } },
  ],
};
