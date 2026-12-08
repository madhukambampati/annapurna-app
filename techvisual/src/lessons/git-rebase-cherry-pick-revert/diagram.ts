import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });
const all = { d2: true, e2: true };

/** Arrows point from child to parent, as in Git. */
export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'a', kind: 'object', x: 80, y: 90, labelKey: 'node.a', noteKey: 'note.a' },
      { id: 'b', kind: 'object', x: 240, y: 90, labelKey: 'node.b', noteKey: 'note.b' },
      { id: 'c', kind: 'object', x: 400, y: 90, labelKey: 'node.c', noteKey: 'note.main', stateLabelKeys: { degraded: 'state.bad' } },
      { id: 'd2', kind: 'object', x: 560, y: 90, labelKey: 'node.d2', noteKey: 'note.d2', hidden: true },
      { id: 'e2', kind: 'object', x: 720, y: 90, labelKey: 'node.e2', noteKey: 'note.feature', hidden: true },
      { id: 'd', kind: 'object', x: 330, y: 290, labelKey: 'node.d', noteKey: 'note.d', stateLabelKeys: { degraded: 'state.orphaned' } },
      { id: 'e', kind: 'object', x: 490, y: 290, labelKey: 'node.e', noteKey: 'note.feature', stateLabelKeys: { degraded: 'state.orphaned' } },
      { id: 'r', kind: 'object', x: 720, y: 290, labelKey: 'node.r', noteKey: 'note.r', hidden: true },
    ],
    connectors: [
      { id: 'b-a', from: 'b', to: 'a', directed: true },
      { id: 'c-b', from: 'c', to: 'b', directed: true },
      { id: 'd-b', from: 'd', to: 'b', directed: true },
      { id: 'e-d', from: 'e', to: 'd', directed: true },
      { id: 'd2-c', from: 'd2', to: 'c', directed: true },
      { id: 'e2-d2', from: 'e2', to: 'd2', directed: true },
      { id: 'r-e2', from: 'r', to: 'e2', directed: true },
    ],
    compact: {
      width: 360,
      height: 700,
      positions: { a: { x: 90, y: 70 }, b: { x: 90, y: 190 }, c: { x: 90, y: 310 }, d2: { x: 90, y: 430 }, e2: { x: 90, y: 550 }, d: { x: 270, y: 260 }, e: { x: 270, y: 390 }, r: { x: 270, y: 640 } },
    },
  },
  steps: [
    {
      id: 'history', descriptionKey: 'step.history', whyKey: 'why.history', activeNodes: ['a', 'b', 'c', 'd', 'e'], activeConnectors: ['b-a', 'c-b', 'd-b', 'e-d'],
    },
    {
      id: 'replayD', descriptionKey: 'step.replayD', whyKey: 'why.replayD', activeNodes: ['d', 'd2', 'c'], activeConnectors: ['d2-c'],
      nodeVisibility: { d2: true }, packets: [pk('rd', 'd2-c', 'packet.replay')],
    },
    {
      id: 'replayE', descriptionKey: 'step.replayE', whyKey: 'why.replayE', activeNodes: ['e', 'e2', 'd2'], activeConnectors: ['e2-d2'],
      nodeVisibility: all, nodeNotes: { e: 'note.e' }, packets: [pk('re', 'e2-d2', 'packet.replay')],
    },
    {
      id: 'orphan', descriptionKey: 'step.orphan', whyKey: 'why.orphan', activeNodes: ['d', 'e', 'e2'],
      nodeVisibility: all, nodeStates: { d: 'degraded', e: 'degraded' }, nodeNotes: { e: 'note.e', d: 'note.oldD' },
    },
    {
      id: 'ff', descriptionKey: 'step.ff', whyKey: 'why.ff', activeNodes: ['a', 'b', 'c', 'd2', 'e2'], activeConnectors: ['b-a', 'c-b', 'd2-c', 'e2-d2'],
      nodeVisibility: all, nodeStates: { d: 'degraded', e: 'degraded' }, nodeNotes: { c: 'note.c', e: 'note.e', d: 'note.oldD', e2: 'note.both' },
    },
    {
      id: 'revert', descriptionKey: 'step.revert', whyKey: 'why.revert', activeNodes: ['c', 'r', 'e2'], activeConnectors: ['r-e2'],
      nodeVisibility: { ...all, r: true }, nodeStates: { c: 'degraded', d: 'degraded', e: 'degraded' }, nodeNotes: { c: 'note.cBad', e: 'note.e', d: 'note.oldD', e2: 'note.e2', r: 'note.rMain' },
      packets: [pk('rv', 'r-e2', 'packet.revert', 'response')],
    },
    {
      id: 'cherry', descriptionKey: 'step.cherry', whyKey: 'why.cherry', activeNodes: ['e2'],
      nodeVisibility: { ...all, r: true }, nodeStates: { c: 'degraded', d: 'degraded', e: 'degraded' }, nodeNotes: { c: 'note.cBad', e: 'note.e', d: 'note.oldD', e2: 'note.cherry', r: 'note.rMain' },
    },
  ],
};
