import type { DiagramConfig } from '../../engine';

/**
 * Simple view: transparent sheets stacked on an overhead projector.
 * Generated layout; strings live in content/dockerfile-layers/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 's1', kind: 'file', x: 120, y: 70, labelKey: 'b.node.s1', quiet: true },
      { id: 's2', kind: 'file', x: 360, y: 70, labelKey: 'b.node.s2', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 's3', kind: 'file', x: 600, y: 70, labelKey: 'b.node.s3', quiet: true },
      { id: 'proj', kind: 'box', x: 600, y: 320, labelKey: 'b.node.proj', noteKey: 'b.n1', quiet: true },
    ],
    connectors: [
      { id: 's1-s2', from: 's1', to: 's2', directed: true },
      { id: 's2-s3', from: 's2', to: 's3', directed: true },
      { id: 's3-proj', from: 's3', to: 'proj', directed: true },
    ],
    compact: { width: 360, height: 310, positions: { s1: { x: 90, y: 70 }, s2: { x: 270, y: 70 }, s3: { x: 270, y: 240 }, proj: { x: 90, y: 240 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['s1'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['s2', 's3', 'proj'], activeConnectors: ['s1-s2', 's2-s3', 's3-proj'], packets: [{ id: 'p1_0', connectorId: 's1-s2', direction: 'forward', tone: 'request', labelKey: 'b.p1' }, { id: 'p1_1', connectorId: 's2-s3', direction: 'forward', tone: 'request', labelKey: 'b.p1' }, { id: 'p1_2', connectorId: 's3-proj', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeNotes: { proj: 'b.n2' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['s3'], nodeNotes: { s1: 'b.n3', s2: 'b.n3', s3: 'b.n4' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['s1', 's2', 's3'], nodeNotes: { s1: 'b.n5', s2: 'b.n4', s3: 'b.n4' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['s2'], nodeStates: { s2: 'degraded' }, nodeNotes: { s2: 'b.n6', s3: 'b.n7' } },
  ],
};
