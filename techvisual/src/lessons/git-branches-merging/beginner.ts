import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a shared recipe book, your own draft notebook, and bringing the changes back.
 * Strings live in content/git-branches-merging/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'book', kind: 'book', x: 110, y: 120, labelKey: 'b.node.book', noteKey: 'b.n1', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'draft', kind: 'letter', x: 360, y: 120, labelKey: 'b.node.draft', noteKey: 'b.n2', quiet: true, hidden: true },
      { id: 'you', kind: 'person', x: 610, y: 120, labelKey: 'b.node.you', noteKey: 'b.n3', quiet: true },
    ],
    connectors: [
      { id: 'book-draft', from: 'book', to: 'draft', directed: true },
      { id: 'draft-you', from: 'draft', to: 'you' },
    ],
    compact: { width: 360, height: 420, positions: { book: { x: 180, y: 70 }, draft: { x: 180, y: 210 }, you: { x: 180, y: 350 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['book'] },
    {
      id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['book', 'draft'], activeConnectors: ['book-draft'], nodeVisibility: { draft: true },
      packets: [{ id: 'p1', connectorId: 'book-draft', direction: 'forward', tone: 'request', labelKey: 'b.p1' }],
    },
    {
      id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['draft', 'you'], activeConnectors: ['draft-you'], nodeVisibility: { draft: true },
      nodeNotes: { draft: 'b.n4', book: 'b.n5' },
    },
    {
      id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['book', 'draft'], activeConnectors: ['book-draft'], nodeVisibility: { draft: true },
      nodeStates: { book: 'degraded' }, nodeNotes: { draft: 'b.n4', book: 'b.n6' },
      packets: [{ id: 'p2', connectorId: 'book-draft', direction: 'reverse', tone: 'response', labelKey: 'b.p2' }],
    },
    {
      id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['book', 'draft', 'you'], activeConnectors: ['book-draft', 'draft-you'], nodeVisibility: { draft: true },
      nodeNotes: { draft: 'b.n7', book: 'b.n8' },
      packets: [{ id: 'p3', connectorId: 'book-draft', direction: 'reverse', tone: 'error', labelKey: 'b.p3' }],
    },
  ],
};
