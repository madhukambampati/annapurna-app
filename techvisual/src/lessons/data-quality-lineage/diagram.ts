import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'src', kind: 'database', x: 100, y: 190, labelKey: 'node.src', noteKey: 'note.src' },
      { id: 'raw', kind: 'file', x: 400, y: 70, labelKey: 'node.raw', noteKey: 'note.raw' },
      { id: 'tests', kind: 'test', x: 400, y: 310, labelKey: 'node.tests', noteKey: 'note.tests' },
      { id: 'mart', kind: 'database', x: 700, y: 190, labelKey: 'node.mart', noteKey: 'note.mart' },
    ],
    connectors: [
      { id: 'src-raw', from: 'src', to: 'raw' },
      { id: 'src-tests', from: 'src', to: 'tests' },
      { id: 'raw-mart', from: 'raw', to: 'mart' },
      { id: 'tests-mart', from: 'tests', to: 'mart' },
    ],
    compact: { width: 360, height: 540, positions: { src: { x: 180, y: 60 }, raw: { x: 90, y: 260 }, tests: { x: 270, y: 260 }, mart: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'load', descriptionKey: 'step.load', whyKey: 'why.load', activeNodes: ["src", "raw"], activeConnectors: ["src-raw"], nodeNotes: { raw: 'n.load.raw' }, packets: [pk('load0', 'src-raw', 'p.load.0', 'request', 'forward')] },
    { id: 'test', descriptionKey: 'step.test', whyKey: 'why.test', activeNodes: ["src", "tests"], activeConnectors: ["src-tests"], nodeNotes: { tests: 'n.test.tests' }, packets: [pk('test0', 'src-tests', 'p.test.0', 'request', 'forward')] },
    { id: 'block', descriptionKey: 'step.block', whyKey: 'why.block', activeNodes: ["tests", "mart"], activeConnectors: ["tests-mart"], nodeNotes: { mart: 'n.block.mart' }, packets: [pk('block0', 'tests-mart', 'p.block.0', 'error', 'forward')] },
    { id: 'lineage', descriptionKey: 'step.lineage', whyKey: 'why.lineage', activeNodes: ["raw", "mart"], activeConnectors: ["raw-mart"], nodeNotes: { mart: 'n.lineage.mart' }, packets: [pk('lineage0', 'raw-mart', 'p.lineage.0', 'response', 'reverse')] },
  ],
};
