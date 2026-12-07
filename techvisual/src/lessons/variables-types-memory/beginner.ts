import type { DiagramConfig } from '../../engine';

/**
 * Simple view: name labels stuck on storage boxes. Strings live in
 * content/variables-types-memory/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'label', kind: 'letter', x: 120, y: 120, labelKey: 'b.node.label', noteKey: 'b.n1', quiet: true },
      { id: 'box', kind: 'box', x: 360, y: 120, labelKey: 'b.node.box', noteKey: 'b.n2', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'label2', kind: 'letter', x: 600, y: 120, labelKey: 'b.node.label2', noteKey: 'b.n3', hidden: true, quiet: true },
    ],
    connectors: [
      { id: 'label-box', from: 'label', to: 'box', directed: true },
      { id: 'label2-box', from: 'label2', to: 'box', directed: true },
    ],
    compact: { width: 360, height: 310, positions: { label: { x: 90, y: 70 }, box: { x: 270, y: 70 }, label2: { x: 270, y: 240 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['label', 'box'], activeConnectors: ['label-box'], packets: [{ id: 'p0', connectorId: 'label-box', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['box'], nodeNotes: { box: 'b.n4' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['label', 'box'], nodeNotes: { label: 'b.n5', box: 'b.n6' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['label2', 'box'], activeConnectors: ['label2-box'], nodeVisibility: { label2: true }, packets: [{ id: 'p3', connectorId: 'label2-box', direction: 'forward', tone: 'request', labelKey: 'b.p2' }] },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['label', 'label2', 'box'], activeConnectors: ['label2-box', 'label-box'], packets: [{ id: 'p4', connectorId: 'label2-box', direction: 'forward', tone: 'error', labelKey: 'b.p3' }], nodeStates: { box: 'degraded' }, nodeNotes: { box: 'b.n7' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['label2', 'box'], nodeStates: { box: 'healthy' }, nodeNotes: { label2: 'b.n8', box: 'b.n6' } },
  ],
};
