import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 't1', kind: 'function', x: 100, y: 80, labelKey: 'node.t1', noteKey: 'note.thread', stateLabelKeys: { degraded: 'state.waiting' } },
      { id: 't2', kind: 'function', x: 100, y: 300, labelKey: 'node.t2', noteKey: 'note.thread', stateLabelKeys: { degraded: 'state.waiting' } },
      { id: 'counter', kind: 'slot', x: 420, y: 190, labelKey: 'node.counter', noteKey: 'note.c41', stateLabelKeys: { down: 'state.wrong' } },
      { id: 'lock', kind: 'box', x: 680, y: 190, labelKey: 'node.lock', noteKey: 'note.free' },
    ],
    connectors: [
      { id: 't1-counter', from: 't1', to: 'counter' },
      { id: 't2-counter', from: 't2', to: 'counter' },
      { id: 'lock-counter', from: 'lock', to: 'counter' },
    ],
    compact: { width: 360, height: 540, positions: { t1: { x: 90, y: 60 }, t2: { x: 270, y: 60 }, counter: { x: 180, y: 260 }, lock: { x: 180, y: 460 } } },
  },
  steps: [
    {
      id: 'read', descriptionKey: 'step.read', whyKey: 'why.read', activeNodes: ['t1', 't2', 'counter'], activeConnectors: ['t1-counter', 't2-counter'],
      nodeNotes: { t1: 'note.read41', t2: 'note.read41' }, packets: [pk('r1', 't1-counter', 'packet.41', 'response', 'reverse'), pk('r2', 't2-counter', 'packet.41', 'response', 'reverse')],
    },
    {
      id: 'write', descriptionKey: 'step.write', whyKey: 'why.write', activeNodes: ['t1', 't2', 'counter'], activeConnectors: ['t1-counter', 't2-counter'],
      nodeStates: { counter: 'down' }, nodeNotes: { t1: 'note.write42', t2: 'note.write42', counter: 'note.c42' },
      packets: [pk('w1', 't1-counter', 'packet.42'), pk('w2', 't2-counter', 'packet.42', 'error')],
    },
    {
      id: 'acquire', descriptionKey: 'step.acquire', whyKey: 'why.acquire', activeNodes: ['t1', 'lock', 'counter'], activeConnectors: ['lock-counter', 't1-counter'],
      nodeStates: { t2: 'degraded' }, nodeNotes: { lock: 'note.byT1', t1: 'note.read41', t2: 'note.waitLock' },
      packets: [pk('a', 'lock-counter', 'packet.acquire'), pk('r', 't1-counter', 'packet.41', 'response', 'reverse')],
    },
    {
      id: 'release', descriptionKey: 'step.release', whyKey: 'why.release', activeNodes: ['t1', 'counter', 'lock'], activeConnectors: ['t1-counter', 'lock-counter'],
      nodeStates: { t2: 'degraded' }, nodeNotes: { counter: 'note.c42', lock: 'note.free', t1: 'note.write42', t2: 'note.waitLock' },
      packets: [pk('w', 't1-counter', 'packet.42'), pk('rel', 'lock-counter', 'packet.release', 'response', 'reverse')],
    },
    {
      id: 'second', descriptionKey: 'step.second', whyKey: 'why.second', activeNodes: ['t2', 'counter', 'lock'], activeConnectors: ['t2-counter', 'lock-counter'],
      nodeNotes: { counter: 'note.c43', lock: 'note.byT2', t2: 'note.write43', t1: 'note.done' },
      packets: [pk('a2', 'lock-counter', 'packet.acquire'), pk('w3', 't2-counter', 'packet.43')],
    },
  ],
};
