import type { DiagramConfig } from '../../engine';

export const diagram: DiagramConfig = {
  introKey: 'tech.intro',
  scene: {
    width: 820, height: 348, tallNodes: true,
    nodes: [
      { id: 'A', kind: 'slot', x: 142, y: 72, quiet: true, labelKey: 'tech.node.A', noteKey: 'tech.start.A' },
      { id: 'B', kind: 'slot', x: 410, y: 72, quiet: true, labelKey: 'tech.node.B', noteKey: 'tech.start.B' },
      { id: 'C', kind: 'slot', x: 677, y: 72, quiet: true, labelKey: 'tech.node.C', noteKey: 'tech.start.C' },
      { id: 'D', kind: 'test', x: 410, y: 278, quiet: true, labelKey: 'tech.node.D', noteKey: 'tech.start.D' },
      { id: 'E', kind: 'slot', x: 677, y: 278, quiet: true, labelKey: 'tech.node.E', noteKey: 'tech.start.E' },
    ],
    connectors: [
      { id: 'AB', from: 'A', to: 'B' },
      { id: 'BC', from: 'B', to: 'C' },
      { id: 'DB', from: 'D', to: 'B' },
      { id: 'CE', from: 'C', to: 'E' },
      { id: 'ED', from: 'E', to: 'D' },
    ],
    compact: {
      width: 360, height: 400,
      positions: {
        A: { x: 89, y: 59 },
        B: { x: 271, y: 59 },
        C: { x: 271, y: 237 },
        D: { x: 89, y: 336 },
        E: { x: 271, y: 336 },
      },
    },
  },
  steps: [
    {
      id: 'range', descriptionKey: 'tech.step.range', whyKey: 'tech.why.range',
      activeNodes: ['A', 'B', 'C'],
      nodeNotes: { B: 'tech.note.rangeB' },
    },
    {
      id: 'inspect', descriptionKey: 'tech.step.inspect', whyKey: 'tech.why.inspect',
      activeNodes: ['B', 'D'],
      nodeNotes: { D: 'tech.note.inspectD' },
      activeConnectors: ['DB'],
      packets: [{ id: 'inspect0', connectorId: 'DB', direction: 'forward', tone: 'request', labelKey: 'tech.move.inspect0' }],
    },
    {
      id: 'shrink', descriptionKey: 'tech.step.shrink', whyKey: 'tech.why.shrink',
      activeNodes: ['C'],
      nodeNotes: { A: 'tech.note.shrinkA', B: 'tech.note.shrinkB', C: 'tech.note.shrinkC' },
      activeConnectors: ['BC'],
      packets: [{ id: 'shrink0', connectorId: 'BC', direction: 'forward', tone: 'request', labelKey: 'tech.move.shrink0' }],
    },
    {
      id: 'probe', descriptionKey: 'tech.step.probe', whyKey: 'tech.why.probe',
      activeNodes: ['C', 'E'],
      nodeNotes: { E: 'tech.note.probeE', D: 'tech.note.probeD' },
      activeConnectors: ['CE'],
      packets: [{ id: 'probe0', connectorId: 'CE', direction: 'forward', tone: 'request', labelKey: 'tech.move.probe0' }],
    },
    {
      id: 'finish', descriptionKey: 'tech.step.finish', whyKey: 'tech.why.finish',
      activeNodes: ['D', 'E'],
      nodeNotes: { D: 'tech.note.finishD' },
      activeConnectors: ['ED'],
      packets: [{ id: 'finish0', connectorId: 'ED', direction: 'forward', tone: 'response', labelKey: 'tech.move.finish0' }],
    },
  ],
};
