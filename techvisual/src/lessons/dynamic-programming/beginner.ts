import type { DiagramConfig } from '../../engine';

export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720, height: 380, tallNodes: true,
    nodes: [
      { id: 'F', kind: 'checklist', x: 103, y: 191, quiet: true, labelKey: 'b.node.F', noteKey: 'b.start.F' },
      { id: 'G', kind: 'box', x: 354, y: 74, quiet: true, labelKey: 'b.node.G', noteKey: 'b.start.G' },
      { id: 'P', kind: 'box', x: 354, y: 308, quiet: true, labelKey: 'b.node.P', noteKey: 'b.start.P' },
      { id: 'U', kind: 'letter', x: 618, y: 74, quiet: true, labelKey: 'b.node.U', noteKey: 'b.start.U', stateLabelKeys: { degraded: 'b.warning.U' } },
      { id: 'V', kind: 'letter', x: 618, y: 308, quiet: true, labelKey: 'b.node.V', noteKey: 'b.start.V' },
    ],
    connectors: [
      { id: 'FG', from: 'F', to: 'G', directed: true },
      { id: 'GU', from: 'G', to: 'U', directed: true },
      { id: 'FP', from: 'F', to: 'P', directed: true },
      { id: 'PV', from: 'P', to: 'V', directed: true },
    ],
    compact: {
      width: 360, height: 420,
      positions: {
        F: { x: 180, y: 63 },
        G: { x: 86, y: 209 },
        P: { x: 274, y: 209 },
        U: { x: 86, y: 360 },
        V: { x: 274, y: 360 },
      },
    },
  },
  steps: [
    {
      id: 'first',
      descriptionKey: 'b.step.first',
      whyKey: 'b.why.first',
      activeNodes: ['F', 'G'],
      activeConnectors: ['FG'],
      packets: [{ id: 'first0', connectorId: 'FG', direction: 'forward', tone: 'request', labelKey: 'b.move.first0' }],
      nodeNotes: { G: 'b.note.firstG' },
    },
    {
      id: 'ones',
      descriptionKey: 'b.step.ones',
      whyKey: 'b.why.ones',
      activeNodes: ['G', 'U'],
      activeConnectors: ['GU'],
      packets: [{ id: 'ones0', connectorId: 'GU', direction: 'forward', tone: 'request', labelKey: 'b.move.ones0' }],
      nodeNotes: { U: 'b.note.onesU' },
    },
    {
      id: 'again',
      descriptionKey: 'b.step.again',
      whyKey: 'b.why.again',
      activeNodes: ['F', 'P'],
      activeConnectors: ['FP'],
      packets: [{ id: 'again0', connectorId: 'FP', direction: 'forward', tone: 'request', labelKey: 'b.move.again0' }],
      nodeNotes: { P: 'b.note.againP' },
    },
    {
      id: 'pair',
      descriptionKey: 'b.step.pair',
      whyKey: 'b.why.pair',
      activeNodes: ['P', 'V'],
      activeConnectors: ['PV'],
      packets: [{ id: 'pair0', connectorId: 'PV', direction: 'forward', tone: 'response', labelKey: 'b.move.pair0' }],
      nodeNotes: { V: 'b.note.pairV' },
      nodeStates: { U: 'degraded' },
    },
    {
      id: 'best',
      descriptionKey: 'b.step.best',
      whyKey: 'b.why.best',
      activeNodes: ['F', 'P', 'V'],
      activeConnectors: ['FP', 'PV'],
      nodeNotes: { F: 'b.note.bestF' },
    },
  ],
};
