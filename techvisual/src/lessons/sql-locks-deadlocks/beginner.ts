import type { DiagramConfig } from '../../engine';

/**
 * Simple view: two cooks, a knife and a cutting board. Each grabs one and waits for the other.
 * Strings live in content/sql-locks-deadlocks/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 300,
    tallNodes: true,
    nodes: [
      { id: 'cook1', kind: 'person', x: 110, y: 70, labelKey: 'b.node.cook1', noteKey: 'b.n1', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'cook2', kind: 'person', x: 110, y: 230, labelKey: 'b.node.cook2', noteKey: 'b.n1', stateLabelKeys: { degraded: 'b.s1', down: 'b.s2' }, quiet: true },
      { id: 'knife', kind: 'box', x: 560, y: 70, labelKey: 'b.node.knife', noteKey: 'b.n2', quiet: true },
      { id: 'board', kind: 'box', x: 560, y: 230, labelKey: 'b.node.board', noteKey: 'b.n2', quiet: true },
    ],
    connectors: [
      { id: 'cook1-knife', from: 'cook1', to: 'knife' },
      { id: 'cook1-board', from: 'cook1', to: 'board' },
      { id: 'cook2-board', from: 'cook2', to: 'board' },
      { id: 'cook2-knife', from: 'cook2', to: 'knife' },
    ],
    compact: { width: 360, height: 420, positions: { cook1: { x: 90, y: 70 }, cook2: { x: 270, y: 70 }, knife: { x: 90, y: 340 }, board: { x: 270, y: 340 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['cook1', 'cook2', 'knife', 'board'] },
    {
      id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['cook1', 'knife', 'cook2', 'board'], activeConnectors: ['cook1-knife', 'cook2-board'],
      nodeNotes: { knife: 'b.n3', board: 'b.n4' },
    },
    {
      id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['cook1', 'cook2'], activeConnectors: ['cook1-board', 'cook2-knife'],
      nodeStates: { cook1: 'degraded', cook2: 'degraded' }, nodeNotes: { knife: 'b.n3', board: 'b.n4' },
    },
    {
      id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['cook2', 'cook1', 'board'], activeConnectors: ['cook1-board'],
      nodeStates: { cook2: 'down' }, nodeNotes: { knife: 'b.n3', board: 'b.n5' },
    },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['cook1', 'cook2', 'knife'], activeConnectors: ['cook1-knife', 'cook2-knife'], nodeNotes: { knife: 'b.n6' } },
  ],
};
