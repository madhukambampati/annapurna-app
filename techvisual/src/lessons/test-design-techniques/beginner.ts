import type { DiagramConfig } from '../../engine';

/**
 * Simple view: testing a lift rated for 8 people.
 * Generated layout; strings live in content/test-design-techniques/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'tester', kind: 'person', x: 120, y: 200, labelKey: 'b.node.tester', quiet: true },
      { id: 'lift', kind: 'box', x: 360, y: 200, labelKey: 'b.node.lift', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'results', kind: 'checklist', x: 600, y: 200, labelKey: 'b.node.results', noteKey: 'b.n1', quiet: true },
    ],
    connectors: [
      { id: 'tester-lift', from: 'tester', to: 'lift', directed: true },
      { id: 'lift-results', from: 'lift', to: 'results', directed: true },
    ],
    compact: { width: 360, height: 310, positions: { tester: { x: 90, y: 70 }, lift: { x: 270, y: 70 }, results: { x: 270, y: 240 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['lift'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['tester', 'lift', 'results'], activeConnectors: ['tester-lift', 'lift-results'], packets: [{ id: 'p1_0', connectorId: 'tester-lift', direction: 'forward', tone: 'request', labelKey: 'b.p1' }, { id: 'p1_1', connectorId: 'lift-results', direction: 'forward', tone: 'response', labelKey: 'b.p2' }], nodeNotes: { results: 'b.n2' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['tester', 'lift', 'results'], activeConnectors: ['tester-lift', 'lift-results'], packets: [{ id: 'p2_0', connectorId: 'tester-lift', direction: 'forward', tone: 'request', labelKey: 'b.p3' }, { id: 'p2_1', connectorId: 'lift-results', direction: 'forward', tone: 'response', labelKey: 'b.p4' }], nodeNotes: { results: 'b.n3' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['tester', 'lift'], activeConnectors: ['tester-lift'], packets: [{ id: 'p3_0', connectorId: 'tester-lift', direction: 'forward', tone: 'request', labelKey: 'b.p5' }] },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['lift', 'results'], activeConnectors: ['lift-results'], packets: [{ id: 'p4_0', connectorId: 'lift-results', direction: 'forward', tone: 'error', labelKey: 'b.p6' }], nodeStates: { lift: 'degraded' }, nodeNotes: { results: 'b.n4' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['results'], nodeNotes: { results: 'b.n5' } },
  ],
};
