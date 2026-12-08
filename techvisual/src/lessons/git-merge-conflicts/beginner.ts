import type { DiagramConfig } from '../../engine';

/**
 * Simple view: two people changed the same sentence in a shared document; an editor decides.
 * Strings live in content/git-merge-conflicts/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'asha', kind: 'person', x: 110, y: 120, labelKey: 'b.node.asha', noteKey: 'b.n1', quiet: true },
      { id: 'doc', kind: 'letter', x: 360, y: 120, labelKey: 'b.node.doc', noteKey: 'b.n2', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'ben', kind: 'person', x: 610, y: 120, labelKey: 'b.node.ben', noteKey: 'b.n3', quiet: true },
    ],
    connectors: [
      { id: 'asha-doc', from: 'asha', to: 'doc', directed: true },
      { id: 'ben-doc', from: 'ben', to: 'doc', directed: true },
    ],
    compact: { width: 360, height: 420, positions: { asha: { x: 180, y: 70 }, doc: { x: 180, y: 210 }, ben: { x: 180, y: 350 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['doc'] },
    {
      id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['asha', 'ben', 'doc'], activeConnectors: ['asha-doc', 'ben-doc'],
      packets: [{ id: 'p1', connectorId: 'asha-doc', direction: 'forward', tone: 'request', labelKey: 'b.p1' }, { id: 'p2', connectorId: 'ben-doc', direction: 'forward', tone: 'request', labelKey: 'b.p2' }],
    },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['doc'], nodeStates: { doc: 'degraded' }, nodeNotes: { doc: 'b.n4' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['asha', 'ben', 'doc'], activeConnectors: ['asha-doc', 'ben-doc'], nodeStates: { doc: 'degraded' }, nodeNotes: { doc: 'b.n4' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['doc'], nodeNotes: { doc: 'b.n5' } },
  ],
};
