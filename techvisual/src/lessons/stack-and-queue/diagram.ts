import type { DiagramConfig } from '../../engine';

const frame = { healthy: 'state.frame' };
const job = { healthy: 'state.waiting' };

/** Left: a call stack that grows upwards. Right: a print queue that is served from the front. */
export const diagram: DiagramConfig = {
  scene: {
    width: 720,
    height: 420,
    tallNodes: true,
    nodes: [
      { id: 'f1', kind: 'function', x: 110, y: 350, labelKey: 'node.f1', noteKey: 'note.mainLine', stateLabelKeys: frame },
      { id: 'f2', kind: 'function', x: 110, y: 210, labelKey: 'node.f2', noteKey: 'note.greetLine', stateLabelKeys: frame, hidden: true },
      { id: 'f3', kind: 'function', x: 110, y: 70, labelKey: 'node.f3', noteKey: 'note.top', stateLabelKeys: frame, hidden: true },
      { id: 'printer', kind: 'server', x: 620, y: 90, labelKey: 'node.printer', noteKey: 'note.idle', stateLabelKeys: { healthy: 'state.ready' } },
      { id: 'j1', kind: 'file', x: 620, y: 330, labelKey: 'node.j1', noteKey: 'note.front', stateLabelKeys: job, hidden: true },
      { id: 'j2', kind: 'file', x: 450, y: 330, labelKey: 'node.j2', stateLabelKeys: job, hidden: true },
      { id: 'j3', kind: 'file', x: 280, y: 330, labelKey: 'node.j3', noteKey: 'note.back', stateLabelKeys: job, hidden: true },
    ],
    connectors: [
      { id: 'f1-f2', from: 'f1', to: 'f2', directed: true },
      { id: 'f2-f3', from: 'f2', to: 'f3', directed: true },
      { id: 'j3-j2', from: 'j3', to: 'j2', directed: true },
      { id: 'j2-j1', from: 'j2', to: 'j1', directed: true },
      { id: 'j1-printer', from: 'j1', to: 'printer', directed: true },
    ],
    compact: {
      width: 360,
      height: 540,
      positions: {
        f1: { x: 90, y: 330 },
        f2: { x: 90, y: 200 },
        f3: { x: 90, y: 70 },
        printer: { x: 270, y: 70 },
        j1: { x: 270, y: 200 },
        j2: { x: 270, y: 330 },
        j3: { x: 270, y: 460 },
      },
    },
  },
  steps: [
    { id: 'main', descriptionKey: 'step.main', whyKey: 'why.main', activeNodes: ['f1'] },
    {
      id: 'pushGreet',
      descriptionKey: 'step.pushGreet', whyKey: 'why.pushGreet',
      nodeVisibility: { f2: true },
      activeNodes: ['f2'],
      packets: [{ id: 'c1', connectorId: 'f1-f2', direction: 'forward', labelKey: 'packet.call' }],
    },
    {
      id: 'pushFormat',
      descriptionKey: 'step.pushFormat', whyKey: 'why.pushFormat',
      nodeVisibility: { f3: true },
      activeNodes: ['f3'],
      packets: [{ id: 'c2', connectorId: 'f2-f3', direction: 'forward', labelKey: 'packet.call' }],
    },
    {
      id: 'popFormat',
      descriptionKey: 'step.popFormat', whyKey: 'why.popFormat',
      nodeVisibility: { f3: false },
      activeNodes: ['f2'],
      nodeNotes: { f2: 'note.gotValue', f1: 'note.mainLine' },
    },
    { id: 'popGreet', descriptionKey: 'step.popGreet', whyKey: 'why.popGreet', nodeVisibility: { f2: false }, activeNodes: ['f1'], nodeNotes: { f1: 'note.done' } },
    {
      id: 'enqueue',
      descriptionKey: 'step.enqueue', whyKey: 'why.enqueue',
      nodeVisibility: { j1: true, j2: true, j3: true },
      activeNodes: ['j1', 'j2', 'j3'],
    },
    {
      id: 'dequeue',
      descriptionKey: 'step.dequeue', whyKey: 'why.dequeue',
      activeNodes: ['printer'],
      nodeNotes: { printer: 'note.printingA' },
      packets: [{ id: 'p1', connectorId: 'j1-printer', direction: 'forward', labelKey: 'packet.jobA' }],
    },
    {
      id: 'next',
      descriptionKey: 'step.next', whyKey: 'why.next',
      nodeVisibility: { j1: false },
      activeNodes: ['j2'],
      nodeNotes: { j2: 'note.front', printer: 'note.idle' },
    },
    { id: 'compare', descriptionKey: 'step.compare', whyKey: 'why.compare', activeNodes: ['f1', 'j2'] },
  ],
};
