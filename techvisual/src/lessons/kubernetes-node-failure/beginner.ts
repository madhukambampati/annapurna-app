import type { DiagramConfig } from '../../engine';

const worker = { healthy: 'b.state.working', degraded: 'b.state.silent', down: 'b.state.away' };

/**
 * Simple view: a restaurant manager who must always have three workers on
 * shift. Same story as the technical view, without Kubernetes words.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'plan', kind: 'checklist', x: 120, y: 70, labelKey: 'b.node.plan', noteKey: 'b.note.want3', quiet: true },
      { id: 'mgr', kind: 'person', x: 360, y: 70, labelKey: 'b.node.manager', noteKey: 'b.note.count3', quiet: true },
      { id: 'w1', kind: 'person', x: 120, y: 320, labelKey: 'b.node.w1', noteKey: 'b.note.cooking', stateLabelKeys: worker },
      { id: 'w2', kind: 'person', x: 360, y: 320, labelKey: 'b.node.w2', noteKey: 'b.note.cooking', stateLabelKeys: worker },
      { id: 'w3', kind: 'person', x: 600, y: 320, labelKey: 'b.node.w3', noteKey: 'b.note.cooking', stateLabelKeys: worker },
      { id: 'w4', kind: 'person', x: 600, y: 70, labelKey: 'b.node.w4', noteKey: 'b.note.new', hidden: true, quiet: true },
    ],
    connectors: [
      { id: 'plan-mgr', from: 'plan', to: 'mgr', labelKey: 'b.conn.reads', directed: true },
      { id: 'mgr-w1', from: 'mgr', to: 'w1' },
      { id: 'mgr-w2', from: 'mgr', to: 'w2' },
      { id: 'mgr-w3', from: 'mgr', to: 'w3' },
      { id: 'mgr-w4', from: 'mgr', to: 'w4' },
    ],
    compact: {
      width: 360,
      height: 640,
      positions: {
        plan: { x: 82, y: 80 }, mgr: { x: 82, y: 320 }, w4: { x: 82, y: 560 },
        w1: { x: 278, y: 150 }, w2: { x: 278, y: 320 }, w3: { x: 278, y: 490 },
      },
    },
  },
  steps: [
    {
      id: 'plan',
      descriptionKey: 'b.step.plan',
      whyKey: 'b.why.plan',
      activeNodes: ['plan', 'mgr'],
      activeConnectors: ['plan-mgr'],
      packets: [{ id: 'goal', connectorId: 'plan-mgr', direction: 'forward', tone: 'request', labelKey: 'b.packet.three' }],
    },
    {
      id: 'checkin',
      descriptionKey: 'b.step.checkin',
      whyKey: 'b.why.checkin',
      activeConnectors: ['mgr-w1', 'mgr-w2', 'mgr-w3'],
      packets: ['w1', 'w2', 'w3'].map((w) => ({ id: `ok-${w}`, connectorId: `mgr-${w}`, direction: 'reverse' as const, tone: 'response' as const, labelKey: 'b.packet.fine' })),
    },
    {
      id: 'silent',
      descriptionKey: 'b.step.silent',
      whyKey: 'b.why.silent',
      activeNodes: ['w2'],
      nodeStates: { w2: 'degraded' },
      nodeNotes: { w2: 'b.note.noAnswer' },
    },
    {
      id: 'away',
      descriptionKey: 'b.step.away',
      whyKey: 'b.why.away',
      activeNodes: ['mgr', 'w2'],
      nodeStates: { w2: 'down' },
      nodeNotes: { mgr: 'b.note.count2', w2: 'b.note.noOrders' },
    },
    {
      id: 'replace',
      descriptionKey: 'b.step.replace',
      whyKey: 'b.why.replace',
      activeNodes: ['mgr', 'w4'],
      activeConnectors: ['mgr-w4'],
      packets: [{ id: 'call', connectorId: 'mgr-w4', direction: 'forward', tone: 'request', labelKey: 'b.packet.startShift' }],
      nodeVisibility: { w4: true },
    },
    {
      id: 'back',
      descriptionKey: 'b.step.back',
      whyKey: 'b.why.back',
      activeNodes: ['mgr', 'w1', 'w3', 'w4'],
      nodeNotes: { mgr: 'b.note.count3', w4: 'b.note.cooking' },
    },
  ],
};
