import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a postman using flat numbers to pick the right mailbox.
 * Generated layout; strings live in content/hashing/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'letter', kind: 'letter', x: 120, y: 70, labelKey: 'b.node.letter', noteKey: 'b.n1', quiet: true },
      { id: 'post', kind: 'person', x: 360, y: 70, labelKey: 'b.node.post', noteKey: 'b.n2', quiet: true },
      { id: 'm1', kind: 'box', x: 120, y: 320, labelKey: 'b.node.m1', noteKey: 'b.n3', quiet: true },
      { id: 'm2', kind: 'box', x: 360, y: 320, labelKey: 'b.node.m2', noteKey: 'b.n3', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'm3', kind: 'box', x: 600, y: 320, labelKey: 'b.node.m3', noteKey: 'b.n3', quiet: true },
    ],
    connectors: [
      { id: 'letter-post', from: 'letter', to: 'post', directed: true },
      { id: 'post-m1', from: 'post', to: 'm1', directed: true },
      { id: 'post-m2', from: 'post', to: 'm2', directed: true },
      { id: 'post-m3', from: 'post', to: 'm3', directed: true },
    ],
    compact: { width: 360, height: 480, positions: { letter: { x: 90, y: 70 }, post: { x: 90, y: 240 }, m1: { x: 270, y: 70 }, m2: { x: 270, y: 240 }, m3: { x: 270, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['letter', 'post'], activeConnectors: ['letter-post'], packets: [{ id: 'p0_0', connectorId: 'letter-post', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['post', 'm2'], activeConnectors: ['post-m2'], packets: [{ id: 'p1_0', connectorId: 'post-m2', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeNotes: { m2: 'b.n4' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['m2'] },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['m2'], activeConnectors: ['post-m2'], packets: [{ id: 'p3_0', connectorId: 'post-m2', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeStates: { m2: 'degraded' }, nodeNotes: { m2: 'b.n5' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['m1', 'm3'], activeConnectors: ['post-m1', 'post-m3'], packets: [{ id: 'p4_0', connectorId: 'post-m1', direction: 'forward', tone: 'request', labelKey: 'b.p2' }, { id: 'p4_1', connectorId: 'post-m3', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeNotes: { m1: 'b.n6', m3: 'b.n7' } },
  ],
};
