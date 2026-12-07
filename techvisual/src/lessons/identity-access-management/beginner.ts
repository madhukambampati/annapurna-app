import type { DiagramConfig } from '../../engine';

/**
 * Simple view: badges and doors in an office building.
 * Generated layout; strings live in content/identity-access-management/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'desk', kind: 'person', x: 120, y: 200, labelKey: 'b.node.desk', quiet: true },
      { id: 'visitor', kind: 'person', x: 360, y: 200, labelKey: 'b.node.visitor', noteKey: 'b.n1', quiet: true },
      { id: 'room', kind: 'box', x: 600, y: 70, labelKey: 'b.node.room', stateLabelKeys: { healthy: 'b.s1' }, quiet: true },
      { id: 'server', kind: 'box', x: 600, y: 330, labelKey: 'b.node.server', stateLabelKeys: { down: 'b.s2' }, quiet: true },
    ],
    connectors: [
      { id: 'visitor-desk', from: 'visitor', to: 'desk', directed: true },
      { id: 'visitor-room', from: 'visitor', to: 'room', directed: true },
      { id: 'visitor-server', from: 'visitor', to: 'server', directed: true },
    ],
    compact: { width: 360, height: 480, positions: { desk: { x: 90, y: 70 }, visitor: { x: 90, y: 240 }, room: { x: 270, y: 70 }, server: { x: 270, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['visitor', 'desk'], activeConnectors: ['visitor-desk'], packets: [{ id: 'p0_0', connectorId: 'visitor-desk', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['desk', 'visitor'], activeConnectors: ['visitor-desk'], packets: [{ id: 'p1_0', connectorId: 'visitor-desk', direction: 'reverse', tone: 'response', labelKey: 'b.p2' }], nodeNotes: { visitor: 'b.n2' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['visitor', 'room'], activeConnectors: ['visitor-room'], packets: [{ id: 'p2_0', connectorId: 'visitor-room', direction: 'forward', tone: 'request', labelKey: 'b.p2' }] },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['visitor', 'server'], activeConnectors: ['visitor-server'], packets: [{ id: 'p3_0', connectorId: 'visitor-server', direction: 'forward', tone: 'error', labelKey: 'b.p2' }], nodeStates: { server: 'down' }, nodeNotes: { server: 'b.n3' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['server'], nodeNotes: { server: 'b.n4' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['visitor'], nodeNotes: { visitor: 'b.n5' } },
  ],
};
