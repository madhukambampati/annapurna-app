import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a shared office with desk bookings and a receptionist who checks on people.
 * Generated layout; strings live in content/probes-requests-limits/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'callers', kind: 'person', x: 120, y: 70, labelKey: 'b.node.callers', quiet: true },
      { id: 'rec', kind: 'person', x: 360, y: 70, labelKey: 'b.node.rec', quiet: true },
      { id: 'worker', kind: 'person', x: 600, y: 70, labelKey: 'b.node.worker', stateLabelKeys: { healthy: 'b.s1', degraded: 'b.s2', down: 'b.s3' }, quiet: true },
      { id: 'booking', kind: 'checklist', x: 600, y: 320, labelKey: 'b.node.booking', quiet: true },
    ],
    connectors: [
      { id: 'callers-rec', from: 'callers', to: 'rec', directed: true },
      { id: 'rec-worker', from: 'rec', to: 'worker', directed: true },
      { id: 'booking-worker', from: 'booking', to: 'worker', directed: true },
    ],
    compact: { width: 360, height: 310, positions: { callers: { x: 90, y: 70 }, rec: { x: 270, y: 70 }, worker: { x: 270, y: 240 }, booking: { x: 90, y: 240 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['booking', 'worker'], activeConnectors: ['booking-worker'], packets: [{ id: 'p0_0', connectorId: 'booking-worker', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { worker: 'b.n1' } },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['rec', 'worker'], activeConnectors: ['rec-worker'], packets: [{ id: 'p1_0', connectorId: 'rec-worker', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeNotes: { rec: 'b.n2' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['callers', 'rec', 'worker'], activeConnectors: ['callers-rec', 'rec-worker'], packets: [{ id: 'p2_0', connectorId: 'callers-rec', direction: 'forward', tone: 'request', labelKey: 'b.p3' }, { id: 'p2_1', connectorId: 'rec-worker', direction: 'forward', tone: 'request', labelKey: 'b.p3' }] },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['worker', 'rec'], nodeStates: { worker: 'degraded' }, nodeNotes: { rec: 'b.n3' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['worker', 'rec'], nodeStates: { worker: 'down' }, nodeNotes: { worker: 'b.n4', rec: 'b.n5' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['worker'], nodeStates: { worker: 'healthy' }, nodeNotes: { worker: 'b.n6', rec: 'b.n2' } },
    { id: 's6', descriptionKey: 'b.step.6', whyKey: 'b.why.6', activeNodes: ['worker'], nodeStates: { worker: 'down' }, nodeNotes: { worker: 'b.n7' } },
  ],
};
