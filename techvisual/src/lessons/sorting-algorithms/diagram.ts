import type { DiagramConfig } from '../../engine';

export const diagram: DiagramConfig = {
  introKey: 'tech.intro',
  scene: {
    width: 820, height: 322, tallNodes: true,
    nodes: [
      { id: 'A', kind: 'slot', x: 117, y: 247, quiet: true, labelKey: 'tech.node.A', noteKey: 'tech.start.A' },
      { id: 'B', kind: 'slot', x: 307, y: 70, quiet: true, labelKey: 'tech.node.B', noteKey: 'tech.start.B' },
      { id: 'C', kind: 'slot', x: 506, y: 247, quiet: true, labelKey: 'tech.node.C', noteKey: 'tech.start.C' },
      { id: 'D', kind: 'slot', x: 705, y: 70, quiet: true, labelKey: 'tech.node.D', noteKey: 'tech.start.D' },
    ],
    connectors: [
      { id: 'AB', from: 'A', to: 'B' },
      { id: 'BC', from: 'B', to: 'C' },
      { id: 'CD', from: 'C', to: 'D' },
      { id: 'AC', from: 'A', to: 'C' },
    ],
    compact: {
      width: 360, height: 328,
      positions: {
        A: { x: 87, y: 68 },
        B: { x: 273, y: 68 },
        C: { x: 273, y: 259 },
        D: { x: 87, y: 259 },
      },
    },
  },
  steps: [
    {
      id: 'first', descriptionKey: 'tech.step.first', whyKey: 'tech.why.first',
      activeNodes: ['A', 'B'],
      nodeNotes: { A: 'tech.note.firstA' },
      activeConnectors: ['AB'],
      packets: [{ id: 'first0', connectorId: 'AB', direction: 'reverse', tone: 'request', labelKey: 'tech.move.first0' }],
    },
    {
      id: 'new', descriptionKey: 'tech.step.new', whyKey: 'tech.why.new',
      activeNodes: ['A', 'C'],
      nodeNotes: { A: 'tech.note.newA', C: 'tech.note.newC' },
      activeConnectors: ['AC'],
      packets: [{ id: 'new0', connectorId: 'AC', direction: 'forward', tone: 'request', labelKey: 'tech.move.new0' }],
    },
    {
      id: 'verify', descriptionKey: 'tech.step.verify', whyKey: 'tech.why.verify',
      activeNodes: ['C', 'D'],
      activeConnectors: ['CD'],
      packets: [{ id: 'verify0', connectorId: 'CD', direction: 'reverse', tone: 'request', labelKey: 'tech.move.verify0' }],
    },
    {
      id: 'swap', descriptionKey: 'tech.step.swap', whyKey: 'tech.why.swap',
      activeNodes: ['A', 'C'],
      nodeNotes: { A: 'tech.note.swapA', C: 'tech.note.swapC' },
      activeConnectors: ['AC'],
      packets: [{ id: 'swap0', connectorId: 'AC', direction: 'reverse', tone: 'response', labelKey: 'tech.move.swap0' }],
    },
    {
      id: 'next', descriptionKey: 'tech.step.next', whyKey: 'tech.why.next',
      activeNodes: ['B', 'C', 'D'],
      nodeNotes: { B: 'tech.note.nextB' },
      activeConnectors: ['BC'],
      packets: [{ id: 'next0', connectorId: 'BC', direction: 'reverse', tone: 'response', labelKey: 'tech.move.next0' }],
    },
    {
      id: 'finish', descriptionKey: 'tech.step.finish', whyKey: 'tech.why.finish',
      activeNodes: ['B', 'C'],
      nodeNotes: { C: 'tech.note.finishC', D: 'tech.note.finishD' },
      activeConnectors: ['CD'],
      packets: [{ id: 'finish0', connectorId: 'CD', direction: 'forward', tone: 'response', labelKey: 'tech.move.finish0' }],
    },
  ],
};
