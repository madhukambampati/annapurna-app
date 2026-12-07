import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 320,
    tallNodes: true,
    nodes: [
      { id: 'spec', kind: 'test', x: 80, y: 160, labelKey: 'node.spec', noteKey: 'note.intent' },
      { id: 'page', kind: 'class', x: 280, y: 160, labelKey: 'node.page', noteKey: 'note.locators' },
      { id: 'pw', kind: 'tool', x: 480, y: 160, labelKey: 'node.pw' },
      { id: 'browser', kind: 'client', x: 680, y: 160, labelKey: 'node.browser' },
      { id: 'report', kind: 'file', x: 480, y: 290, labelKey: 'node.report' },
    ],
    connectors: [
      { id: 's-p', from: 'spec', to: 'page' },
      { id: 'p-w', from: 'page', to: 'pw' },
      { id: 'w-b', from: 'pw', to: 'browser' },
      { id: 'w-r', from: 'pw', to: 'report' },
    ],
    compact: {
      width: 360,
      height: 540,
      positions: { spec: { x: 90, y: 70 }, page: { x: 270, y: 70 }, pw: { x: 180, y: 240 }, browser: { x: 90, y: 410 }, report: { x: 280, y: 410 } },
    },
  },
  steps: [
    { id: 'call', descriptionKey: 'step.call', whyKey: 'why.call', activeNodes: ['spec', 'page'], activeConnectors: ['s-p'], packets: [pk('a', 's-p', 'packet.login')] },
    { id: 'locate', descriptionKey: 'step.locate', whyKey: 'why.locate', activeNodes: ['page', 'pw'], activeConnectors: ['p-w'], packets: [pk('b', 'p-w', 'packet.fill')], nodeNotes: { pw: 'note.byLabel' } },
    { id: 'autowait', descriptionKey: 'step.autowait', whyKey: 'why.autowait', activeNodes: ['pw', 'browser'], activeConnectors: ['w-b'], packets: [pk('c', 'w-b', 'packet.check')], nodeNotes: { pw: 'note.actionable' } },
    { id: 'act', descriptionKey: 'step.act', whyKey: 'why.act', activeNodes: ['pw', 'browser'], activeConnectors: ['w-b'], packets: [pk('d', 'w-b', 'packet.click'), pk('e', 'w-b', 'packet.dashboard', 'response', 'reverse')] },
    { id: 'assert', descriptionKey: 'step.assert', whyKey: 'why.assert', activeNodes: ['spec', 'pw', 'browser'], activeConnectors: ['w-b'], packets: [pk('f', 'w-b', 'packet.expect')], nodeNotes: { spec: 'note.retrying' } },
    { id: 'report', descriptionKey: 'step.report', whyKey: 'why.report', activeNodes: ['pw', 'report'], activeConnectors: ['w-r'], packets: [pk('g', 'w-r', 'packet.result', 'response')], nodeNotes: { report: 'note.passed' } },
    { id: 'change', descriptionKey: 'step.change', whyKey: 'why.change', activeNodes: ['browser', 'page'], nodeNotes: { browser: 'note.renamed', page: 'note.oneEdit' } },
  ],
};
