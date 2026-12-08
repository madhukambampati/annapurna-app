import type { DiagramConfig } from '../../engine';

/**
 * Simple view: moving coins between two jars with a referee who makes sure it is all or nothing.
 * Strings live in content/sql-transactions-acid/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'jarA', kind: 'box', x: 110, y: 120, labelKey: 'b.node.jarA', noteKey: 'b.n1', quiet: true },
      { id: 'referee', kind: 'checklist', x: 360, y: 120, labelKey: 'b.node.referee', noteKey: 'b.n2', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'jarB', kind: 'box', x: 610, y: 120, labelKey: 'b.node.jarB', noteKey: 'b.n1', quiet: true },
    ],
    connectors: [
      { id: 'jarA-referee', from: 'jarA', to: 'referee', directed: true },
      { id: 'referee-jarB', from: 'referee', to: 'jarB', directed: true },
    ],
    compact: { width: 360, height: 420, positions: { jarA: { x: 180, y: 70 }, referee: { x: 180, y: 210 }, jarB: { x: 180, y: 350 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['jarA', 'jarB'] },
    {
      id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['jarA', 'referee'], activeConnectors: ['jarA-referee'], nodeNotes: { jarA: 'b.n3', referee: 'b.n4' },
      packets: [{ id: 'p1', connectorId: 'jarA-referee', direction: 'forward', tone: 'request', labelKey: 'b.p1' }],
    },
    {
      id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['referee', 'jarB'], activeConnectors: ['referee-jarB'], nodeNotes: { jarA: 'b.n3', referee: 'b.n5', jarB: 'b.n6' },
      packets: [{ id: 'p2', connectorId: 'referee-jarB', direction: 'forward', tone: 'response', labelKey: 'b.p2' }],
    },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['referee', 'jarA'], nodeStates: { referee: 'degraded' }, nodeNotes: { referee: 'b.n7', jarA: 'b.n1' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['jarA', 'referee', 'jarB'] },
  ],
};
