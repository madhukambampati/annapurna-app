import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 340,
    tallNodes: true,
    nodes: [
      { id: 'dataset', kind: 'database', x: 80, y: 170, labelKey: 'node.dataset', noteKey: 'note.cases' },
      { id: 'app', kind: 'model', x: 240, y: 170, labelKey: 'node.app' },
      { id: 'code', kind: 'test', x: 400, y: 80, labelKey: 'node.code' },
      { id: 'judge', kind: 'model', x: 400, y: 260, labelKey: 'node.judge' },
      { id: 'report', kind: 'file', x: 560, y: 170, labelKey: 'node.report' },
      { id: 'ci', kind: 'tool', x: 720, y: 170, labelKey: 'node.ci' },
    ],
    connectors: [
      { id: 'd-a', from: 'dataset', to: 'app' },
      { id: 'a-c', from: 'app', to: 'code' },
      { id: 'a-j', from: 'app', to: 'judge' },
      { id: 'c-r', from: 'code', to: 'report' },
      { id: 'j-r', from: 'judge', to: 'report' },
      { id: 'r-ci', from: 'report', to: 'ci' },
    ],
    compact: {
      width: 360,
      height: 600,
      positions: { dataset: { x: 90, y: 60 }, app: { x: 270, y: 60 }, code: { x: 90, y: 230 }, judge: { x: 270, y: 230 }, report: { x: 180, y: 390 }, ci: { x: 180, y: 530 } },
    },
  },
  steps: [
    { id: 'cases', descriptionKey: 'step.cases', whyKey: 'why.cases', activeNodes: ['dataset'], nodeNotes: { dataset: 'note.mix' } },
    { id: 'run', descriptionKey: 'step.run', whyKey: 'why.run', activeNodes: ['dataset', 'app'], activeConnectors: ['d-a'], packets: [pk('a', 'd-a', 'packet.inputs')], nodeNotes: { app: 'note.v2' } },
    { id: 'code', descriptionKey: 'step.code', whyKey: 'why.code', activeNodes: ['app', 'code'], activeConnectors: ['a-c'], packets: [pk('b', 'a-c', 'packet.outputs')], nodeNotes: { code: 'note.checks' } },
    { id: 'judge', descriptionKey: 'step.judge', whyKey: 'why.judge', activeNodes: ['app', 'judge'], activeConnectors: ['a-j'], packets: [pk('c', 'a-j', 'packet.outputs')], nodeNotes: { judge: 'note.rubric' } },
    { id: 'aggregate', descriptionKey: 'step.aggregate', whyKey: 'why.aggregate', activeNodes: ['code', 'judge', 'report'], activeConnectors: ['c-r', 'j-r'], packets: [pk('d', 'c-r', 'packet.scores', 'response'), pk('e', 'j-r', 'packet.scores', 'response')], nodeNotes: { report: 'note.compare' } },
    { id: 'gate', descriptionKey: 'step.gate', whyKey: 'why.gate', activeNodes: ['report', 'ci'], activeConnectors: ['r-ci'], packets: [pk('f', 'r-ci', 'packet.verdict')], nodeNotes: { ci: 'note.blocked' } },
  ],
};
