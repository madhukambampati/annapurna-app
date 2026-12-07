import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a shared warehouse ledger with a single sign-out pen.
 * Generated layout; strings live in content/terraform-state-locking/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'a', kind: 'person', x: 120, y: 70, labelKey: 'b.node.a', quiet: true },
      { id: 'b', kind: 'person', x: 600, y: 70, labelKey: 'b.node.b', quiet: true },
      { id: 'pen', kind: 'checklist', x: 360, y: 70, labelKey: 'b.node.pen', noteKey: 'b.n1', quiet: true },
      { id: 'ledger', kind: 'book', x: 360, y: 330, labelKey: 'b.node.ledger', noteKey: 'b.n2', quiet: true },
    ],
    connectors: [
      { id: 'a-pen', from: 'a', to: 'pen', directed: true },
      { id: 'b-pen', from: 'b', to: 'pen', directed: true },
      { id: 'a-ledger', from: 'a', to: 'ledger', directed: true },
      { id: 'b-ledger', from: 'b', to: 'ledger', directed: true },
    ],
    compact: { width: 360, height: 310, positions: { a: { x: 90, y: 70 }, b: { x: 270, y: 70 }, pen: { x: 90, y: 240 }, ledger: { x: 270, y: 240 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['a', 'pen'], activeConnectors: ['a-pen'], packets: [{ id: 'p0_0', connectorId: 'a-pen', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { pen: 'b.n3' } },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['a', 'ledger'], activeConnectors: ['a-ledger'], packets: [{ id: 'p1_0', connectorId: 'a-ledger', direction: 'forward', tone: 'request', labelKey: 'b.p2' }] },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['b', 'pen'], activeConnectors: ['b-pen'], packets: [{ id: 'p2_0', connectorId: 'b-pen', direction: 'forward', tone: 'error', labelKey: 'b.p3' }], nodeNotes: { b: 'b.n4' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['a', 'ledger', 'pen'], activeConnectors: ['a-ledger'], packets: [{ id: 'p3_0', connectorId: 'a-ledger', direction: 'forward', tone: 'request', labelKey: 'b.p4' }], nodeNotes: { ledger: 'b.n5', pen: 'b.n1' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['b', 'pen', 'ledger'], activeConnectors: ['b-pen', 'b-ledger'], packets: [{ id: 'p4_0', connectorId: 'b-pen', direction: 'forward', tone: 'request', labelKey: 'b.p1' }, { id: 'p4_1', connectorId: 'b-ledger', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeNotes: { pen: 'b.n6', b: 'b.n7' } },
  ],
};
