import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 340,
    tallNodes: true,
    nodes: [
      { id: 'req', kind: 'file', x: 90, y: 170, labelKey: 'node.req', noteKey: 'note.rule' },
      { id: 'low', kind: 'slot', x: 320, y: 60, labelKey: 'node.low' },
      { id: 'valid', kind: 'slot', x: 320, y: 170, labelKey: 'node.valid' },
      { id: 'high', kind: 'slot', x: 320, y: 280, labelKey: 'node.high' },
      { id: 'tests', kind: 'test', x: 540, y: 170, labelKey: 'node.tests' },
      { id: 'app', kind: 'api', x: 700, y: 170, labelKey: 'node.app' },
    ],
    connectors: [
      { id: 'r-l', from: 'req', to: 'low' },
      { id: 'r-v', from: 'req', to: 'valid' },
      { id: 'r-h', from: 'req', to: 'high' },
      { id: 'l-t', from: 'low', to: 'tests' },
      { id: 'v-t', from: 'valid', to: 'tests' },
      { id: 'h-t', from: 'high', to: 'tests' },
      { id: 't-a', from: 'tests', to: 'app' },
    ],
    compact: {
      width: 360,
      height: 560,
      positions: { req: { x: 270, y: 60 }, low: { x: 90, y: 60 }, valid: { x: 180, y: 200 }, high: { x: 270, y: 340 }, tests: { x: 90, y: 340 }, app: { x: 180, y: 480 } },
    },
  },
  steps: [
    { id: 'read', descriptionKey: 'step.read', whyKey: 'why.read', activeNodes: ['req'] },
    { id: 'partition', descriptionKey: 'step.partition', whyKey: 'why.partition', activeNodes: ['req', 'low', 'valid', 'high'], activeConnectors: ['r-l', 'r-v', 'r-h'], nodeNotes: { low: 'note.lowRange', valid: 'note.validRange', high: 'note.highRange' } },
    { id: 'pick', descriptionKey: 'step.pick', whyKey: 'why.pick', activeNodes: ['low', 'valid', 'high', 'tests'], activeConnectors: ['l-t', 'v-t', 'h-t'], packets: [pk('a', 'l-t', 'packet.v10'), pk('b', 'v-t', 'packet.v40'), pk('c', 'h-t', 'packet.v80')], nodeNotes: { tests: 'note.three' } },
    { id: 'runEp', descriptionKey: 'step.runEp', whyKey: 'why.runEp', activeNodes: ['tests', 'app'], activeConnectors: ['t-a'], packets: [pk('d', 't-a', 'packet.three'), pk('e', 't-a', 'packet.pass', 'response', 'reverse')], nodeNotes: { app: 'note.allPass' } },
    { id: 'boundaries', descriptionKey: 'step.boundaries', whyKey: 'why.boundaries', activeNodes: ['low', 'valid', 'high'], nodeNotes: { low: 'note.b17', valid: 'note.b1865', high: 'note.b66' } },
    { id: 'runBva', descriptionKey: 'step.runBva', whyKey: 'why.runBva', activeNodes: ['tests', 'app'], activeConnectors: ['t-a'], packets: [pk('f', 't-a', 'packet.v65'), pk('g', 't-a', 'packet.rejected', 'error', 'reverse')], nodeStates: { app: 'down' }, nodeNotes: { tests: 'note.seven', app: 'note.bug' } },
    { id: 'report', descriptionKey: 'step.report', whyKey: 'why.report', activeNodes: ['tests'], nodeNotes: { tests: 'note.reported' } },
  ],
};
