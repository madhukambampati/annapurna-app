import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a restaurant. A food inspector (the test) orders a known dish
 * through the waiter (the API) and checks what arrives, not just that a
 * plate arrived.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'inspector', kind: 'person', x: 100, y: 70, labelKey: 'b.node.inspector', noteKey: 'b.note.expects', quiet: true, stateLabelKeys: { down: 'b.state.reports' } },
      { id: 'waiter', kind: 'person', x: 360, y: 70, labelKey: 'b.node.waiter', noteKey: 'b.note.ready', quiet: true },
      { id: 'kitchen', kind: 'box', x: 620, y: 70, labelKey: 'b.node.kitchen', noteKey: 'b.note.ready', quiet: true, stateLabelKeys: { degraded: 'b.state.mistake' } },
      { id: 'plate', kind: 'box', x: 360, y: 320, labelKey: 'b.node.plate', noteKey: 'b.note.empty', quiet: true },
      { id: 'pantry', kind: 'database', x: 620, y: 320, labelKey: 'b.node.pantry', noteKey: 'b.note.stocked', quiet: true },
    ],
    connectors: [
      { id: 'inspector-waiter', from: 'inspector', to: 'waiter', directed: true },
      { id: 'waiter-kitchen', from: 'waiter', to: 'kitchen', directed: true },
      { id: 'kitchen-pantry', from: 'kitchen', to: 'pantry' },
      { id: 'kitchen-plate', from: 'kitchen', to: 'plate', directed: true },
      { id: 'plate-inspector', from: 'plate', to: 'inspector', directed: true },
    ],
    compact: {
      width: 360,
      height: 480,
      positions: {
        inspector: { x: 90, y: 70 }, waiter: { x: 270, y: 70 },
        plate: { x: 90, y: 240 }, kitchen: { x: 270, y: 240 },
        pantry: { x: 270, y: 410 },
      },
    },
  },
  steps: [
    {
      id: 'order',
      descriptionKey: 'b.step.order',
      whyKey: 'b.why.order',
      activeNodes: ['inspector', 'waiter'],
      activeConnectors: ['inspector-waiter'],
      packets: [{ id: 'o', connectorId: 'inspector-waiter', direction: 'forward', tone: 'request', labelKey: 'b.packet.slip' }],
      nodeNotes: { waiter: 'b.note.checksTable' },
    },
    {
      id: 'kitchen',
      descriptionKey: 'b.step.kitchen',
      whyKey: 'b.why.kitchen',
      activeNodes: ['kitchen', 'pantry'],
      activeConnectors: ['waiter-kitchen', 'kitchen-pantry'],
      packets: [{ id: 'k', connectorId: 'waiter-kitchen', direction: 'forward', tone: 'request', labelKey: 'b.packet.order' }],
      nodeNotes: { kitchen: 'b.note.cooking3' },
    },
    {
      id: 'serve',
      descriptionKey: 'b.step.serve',
      whyKey: 'b.why.serve',
      activeNodes: ['plate', 'inspector'],
      activeConnectors: ['kitchen-plate', 'plate-inspector'],
      packets: [{ id: 's', connectorId: 'plate-inspector', direction: 'forward', tone: 'response', labelKey: 'b.packet.plate' }],
      nodeNotes: { plate: 'b.note.three' },
    },
    {
      id: 'check',
      descriptionKey: 'b.step.check',
      whyKey: 'b.why.check',
      activeNodes: ['inspector'],
      nodeNotes: { inspector: 'b.note.allGood' },
    },
    {
      id: 'mistake',
      descriptionKey: 'b.step.mistake',
      whyKey: 'b.why.mistake',
      activeNodes: ['kitchen', 'plate'],
      activeConnectors: ['kitchen-plate'],
      packets: [{ id: 'm', connectorId: 'kitchen-plate', direction: 'forward', tone: 'error', labelKey: 'b.packet.one' }],
      nodeStates: { kitchen: 'degraded' },
      nodeNotes: { kitchen: 'b.note.cooking1', plate: 'b.note.one', inspector: 'b.note.expects' },
    },
    {
      id: 'caught',
      descriptionKey: 'b.step.caught',
      whyKey: 'b.why.caught',
      activeNodes: ['inspector'],
      nodeStates: { inspector: 'down' },
      nodeNotes: { inspector: 'b.note.wrongCount' },
    },
  ],
};
