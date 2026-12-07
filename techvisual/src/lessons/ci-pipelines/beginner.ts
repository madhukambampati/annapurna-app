import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a bakery checkpoint that every tray must pass.
 * Generated layout; strings live in content/ci-pipelines/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'baker', kind: 'person', x: 120, y: 70, labelKey: 'b.node.baker', quiet: true },
      { id: 'c1', kind: 'checklist', x: 360, y: 70, labelKey: 'b.node.c1', quiet: true },
      { id: 'c2', kind: 'checklist', x: 600, y: 70, labelKey: 'b.node.c2', stateLabelKeys: { down: 'b.s1' }, quiet: true },
      { id: 'c3', kind: 'checklist', x: 600, y: 320, labelKey: 'b.node.c3', quiet: true },
      { id: 'shelf', kind: 'box', x: 360, y: 320, labelKey: 'b.node.shelf', noteKey: 'b.n1', quiet: true },
    ],
    connectors: [
      { id: 'baker-c1', from: 'baker', to: 'c1', directed: true },
      { id: 'c1-c2', from: 'c1', to: 'c2', directed: true },
      { id: 'c2-c3', from: 'c2', to: 'c3', directed: true },
      { id: 'c3-shelf', from: 'c3', to: 'shelf', directed: true },
    ],
    compact: { width: 360, height: 480, positions: { baker: { x: 90, y: 70 }, c1: { x: 270, y: 70 }, c2: { x: 270, y: 240 }, c3: { x: 90, y: 240 }, shelf: { x: 90, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['baker', 'c1'], activeConnectors: ['baker-c1'], packets: [{ id: 'p0_0', connectorId: 'baker-c1', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['c1', 'c2'], activeConnectors: ['c1-c2'], packets: [{ id: 'p1_0', connectorId: 'c1-c2', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { c1: 'b.n2' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['c2'], nodeStates: { c2: 'down' }, nodeNotes: { c2: 'b.n3' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['baker', 'c1', 'c2'], activeConnectors: ['baker-c1'], packets: [{ id: 'p3_0', connectorId: 'baker-c1', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeStates: { c2: 'healthy' }, nodeNotes: { c2: 'b.n2' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['c3'], activeConnectors: ['c2-c3'], packets: [{ id: 'p4_0', connectorId: 'c2-c3', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { c3: 'b.n2' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['shelf'], activeConnectors: ['c3-shelf'], packets: [{ id: 'p5_0', connectorId: 'c3-shelf', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { shelf: 'b.n4' } },
  ],
};
