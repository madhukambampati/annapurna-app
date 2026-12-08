import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a library, its shelves, and the catalogue that says where each author's books are.
 * Strings live in content/sql-indexes-query-plans/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 280,
    tallNodes: true,
    nodes: [
      { id: 'you', kind: 'person', x: 110, y: 200, labelKey: 'b.node.you', noteKey: 'b.n1', quiet: true },
      { id: 'catalogue', kind: 'book', x: 360, y: 70, labelKey: 'b.node.catalogue', noteKey: 'b.n2', quiet: true, hidden: true },
      { id: 'shelves', kind: 'box', x: 610, y: 200, labelKey: 'b.node.shelves', noteKey: 'b.n3', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
    ],
    connectors: [
      { id: 'you-shelves', from: 'you', to: 'shelves', directed: true },
      { id: 'you-catalogue', from: 'you', to: 'catalogue', directed: true },
      { id: 'catalogue-shelves', from: 'catalogue', to: 'shelves', directed: true },
    ],
    compact: { width: 360, height: 420, positions: { you: { x: 90, y: 70 }, catalogue: { x: 270, y: 210 }, shelves: { x: 90, y: 350 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['you'], nodeNotes: { you: 'b.n4' } },
    {
      id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['you', 'shelves'], activeConnectors: ['you-shelves'],
      nodeStates: { shelves: 'degraded' }, nodeNotes: { shelves: 'b.n5' },
      packets: [{ id: 'p1', connectorId: 'you-shelves', direction: 'forward', tone: 'request', labelKey: 'b.p1' }],
    },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['catalogue'], nodeVisibility: { catalogue: true } },
    {
      id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['you', 'catalogue', 'shelves'], activeConnectors: ['you-catalogue', 'catalogue-shelves'],
      nodeVisibility: { catalogue: true }, nodeNotes: { catalogue: 'b.n6', shelves: 'b.n7' },
      packets: [{ id: 'p2', connectorId: 'you-catalogue', direction: 'forward', tone: 'request', labelKey: 'b.p2' }, { id: 'p3', connectorId: 'catalogue-shelves', direction: 'forward', tone: 'request', labelKey: 'b.p3' }],
    },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['catalogue', 'shelves'], nodeVisibility: { catalogue: true }, nodeNotes: { catalogue: 'b.n8' } },
  ],
};
