import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

/** Commits point to their parents (arrows go child → parent), as in Git. */
export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'c1', kind: 'object', x: 90, y: 90, labelKey: 'node.c1', noteKey: 'note.c1' },
      { id: 'c2', kind: 'object', x: 250, y: 90, labelKey: 'node.c2', noteKey: 'note.main' },
      { id: 'f1', kind: 'object', x: 340, y: 290, labelKey: 'node.f1', noteKey: 'note.f1', hidden: true },
      { id: 'f2', kind: 'object', x: 520, y: 290, labelKey: 'node.f2', noteKey: 'note.feature', hidden: true },
      { id: 'm3', kind: 'object', x: 430, y: 90, labelKey: 'node.m3', noteKey: 'note.main', hidden: true },
      { id: 'mm', kind: 'object', x: 660, y: 90, labelKey: 'node.mm', noteKey: 'note.mainHead', hidden: true, stateLabelKeys: { degraded: 'state.conflict' } },
    ],
    connectors: [
      { id: 'c2-c1', from: 'c2', to: 'c1', directed: true },
      { id: 'f1-c2', from: 'f1', to: 'c2', directed: true },
      { id: 'f2-f1', from: 'f2', to: 'f1', directed: true },
      { id: 'm3-c2', from: 'm3', to: 'c2', directed: true },
      { id: 'mm-m3', from: 'mm', to: 'm3', directed: true },
      { id: 'mm-f2', from: 'mm', to: 'f2', directed: true },
    ],
    compact: {
      width: 360,
      height: 640,
      positions: { c1: { x: 90, y: 70 }, c2: { x: 90, y: 210 }, m3: { x: 90, y: 370 }, mm: { x: 90, y: 560 }, f1: { x: 270, y: 300 }, f2: { x: 270, y: 450 } },
    },
  },
  steps: [
    {
      id: 'start', descriptionKey: 'step.start', whyKey: 'why.start', activeNodes: ['c1', 'c2'], activeConnectors: ['c2-c1'],
      packets: [pk('s', 'c2-c1', 'packet.parent')],
    },
    {
      id: 'branch', descriptionKey: 'step.branch', whyKey: 'why.branch', activeNodes: ['c2'], nodeNotes: { c2: 'note.both' },
    },
    {
      id: 'work', descriptionKey: 'step.work', whyKey: 'why.work', activeNodes: ['f1', 'f2', 'c2'], activeConnectors: ['f1-c2', 'f2-f1'],
      nodeVisibility: { f1: true, f2: true }, nodeNotes: { c2: 'note.main', f2: 'note.featureHead' },
      packets: [pk('w1', 'f1-c2', 'packet.commit'), pk('w2', 'f2-f1', 'packet.commit')],
    },
    {
      id: 'mainMoves', descriptionKey: 'step.mainMoves', whyKey: 'why.mainMoves', activeNodes: ['m3', 'c2'], activeConnectors: ['m3-c2'],
      nodeVisibility: { f1: true, f2: true, m3: true }, nodeNotes: { c2: 'note.base', m3: 'note.main' },
      packets: [pk('m', 'm3-c2', 'packet.teammate')],
    },
    {
      id: 'merge', descriptionKey: 'step.merge', whyKey: 'why.merge', activeNodes: ['mm', 'm3', 'f2'], activeConnectors: ['mm-m3', 'mm-f2'],
      nodeVisibility: { f1: true, f2: true, m3: true, mm: true }, nodeNotes: { c2: 'note.base', m3: 'note.m3', mm: 'note.mainHead' },
      packets: [pk('j1', 'mm-m3', 'packet.parent1'), pk('j2', 'mm-f2', 'packet.parent2')],
    },
    {
      id: 'conflict', descriptionKey: 'step.conflict', whyKey: 'why.conflict', activeNodes: ['mm', 'm3', 'f2'], activeConnectors: ['mm-m3', 'mm-f2'],
      nodeVisibility: { f1: true, f2: true, m3: true, mm: true }, nodeStates: { mm: 'degraded' }, nodeNotes: { c2: 'note.base', m3: 'note.m3', mm: 'note.conflict' },
      packets: [pk('x1', 'mm-m3', 'packet.timeout10', 'error'), pk('x2', 'mm-f2', 'packet.timeout30', 'error')],
    },
    {
      id: 'resolve', descriptionKey: 'step.resolve', whyKey: 'why.resolve', activeNodes: ['mm'],
      nodeVisibility: { f1: true, f2: true, m3: true, mm: true }, nodeNotes: { c2: 'note.base', m3: 'note.m3', mm: 'note.resolved' },
    },
    {
      id: 'delete', descriptionKey: 'step.delete', whyKey: 'why.delete', activeNodes: ['mm', 'm3', 'f2', 'f1', 'c2', 'c1'], activeConnectors: ['mm-m3', 'mm-f2', 'f2-f1', 'f1-c2', 'm3-c2', 'c2-c1'],
      nodeVisibility: { f1: true, f2: true, m3: true, mm: true }, nodeNotes: { c2: 'note.base', m3: 'note.m3', f2: 'note.deleted', mm: 'note.mainHead' },
    },
  ],
};
