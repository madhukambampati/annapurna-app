import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a head office keeps the price list and posts copies to branches.
 * Strings live in content/sql-replication-sharding/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 780,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'customer', kind: 'person', x: 100, y: 190, labelKey: 'b.node.customer', noteKey: 'b.n0', quiet: true },
      { id: 'head', kind: 'book', x: 400, y: 80, labelKey: 'b.node.head', noteKey: 'b.n1', stateLabelKeys: { down: 'b.s2' }, quiet: true },
      { id: 'branch1', kind: 'book', x: 400, y: 300, labelKey: 'b.node.branch1', noteKey: 'b.n1', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'branch2', kind: 'book', x: 680, y: 190, labelKey: 'b.node.branch2', noteKey: 'b.n1', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
    ],
    connectors: [
      { id: 'customer-head', from: 'customer', to: 'head' },
      { id: 'customer-branch1', from: 'customer', to: 'branch1' },
      { id: 'head-branch1', from: 'head', to: 'branch1' },
      { id: 'head-branch2', from: 'head', to: 'branch2' },
    ],
    compact: { width: 360, height: 520, positions: { customer: { x: 180, y: 60 }, head: { x: 90, y: 240 }, branch1: { x: 270, y: 240 }, branch2: { x: 180, y: 440 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['head', 'branch1', 'branch2'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['head'], nodeNotes: { head: 'b.n2' } },
    {
      id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['head', 'branch1', 'branch2'], activeConnectors: ['head-branch1', 'head-branch2'],
      nodeStates: { branch1: 'degraded', branch2: 'degraded' }, nodeNotes: { head: 'b.n2' },
    },
    {
      id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['customer', 'branch1'], activeConnectors: ['customer-branch1'],
      nodeStates: { branch1: 'degraded' }, nodeNotes: { head: 'b.n2', customer: 'b.n3' },
    },
    {
      id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['head', 'branch1'],
      nodeStates: { head: 'down' }, nodeNotes: { branch1: 'b.n4' },
    },
  ],
};
