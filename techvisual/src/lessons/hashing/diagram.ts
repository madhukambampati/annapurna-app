import type { DiagramConfig } from '../../engine';

const bucket = { healthy: 'state.bucket', degraded: 'state.collision' };
const slot = (i: number, y: number) =>
  ({ id: `slot${i}`, kind: 'slot', x: 600, y, labelKey: `node.slot${i}`, noteKey: 'note.empty', stateLabelKeys: bucket }) as const;

/**
 * Four buckets and a deliberately simple hash (a = 1 … z = 26, add the
 * letters, take the remainder by 4) so every number can be checked by hand.
 */
export const diagram: DiagramConfig = {
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'key', kind: 'file', x: 90, y: 200, labelKey: 'node.key', noteKey: 'note.keyAsha', stateLabelKeys: { healthy: 'state.key' } },
      { id: 'hash', kind: 'function', x: 330, y: 200, labelKey: 'node.hash', noteKey: 'note.hashRule', stateLabelKeys: { healthy: 'state.function' } },
      slot(0, 50),
      slot(1, 150),
      slot(2, 250),
      slot(3, 350),
    ],
    connectors: [
      { id: 'key-hash', from: 'key', to: 'hash', directed: true },
      ...[0, 1, 2, 3].map((i) => ({ id: `hash-slot${i}`, from: 'hash', to: `slot${i}`, directed: true })),
    ],
    compact: {
      width: 360,
      height: 640,
      positions: {
        key: { x: 90, y: 80 },
        hash: { x: 90, y: 330 },
        slot0: { x: 270, y: 90 },
        slot1: { x: 270, y: 250 },
        slot2: { x: 270, y: 410 },
        slot3: { x: 270, y: 570 },
      },
    },
  },
  steps: [
    { id: 'table', descriptionKey: 'step.table', whyKey: 'why.table', activeNodes: ['slot0', 'slot1', 'slot2', 'slot3'] },
    {
      id: 'hashAsha',
      descriptionKey: 'step.hashAsha', whyKey: 'why.hashAsha',
      activeNodes: ['hash'],
      nodeNotes: { hash: 'note.hashAsha' },
      packets: [{ id: 'k1', connectorId: 'key-hash', direction: 'forward', labelKey: 'packet.asha' }],
    },
    {
      id: 'storeAsha',
      descriptionKey: 'step.storeAsha', whyKey: 'why.storeAsha',
      activeNodes: ['slot1'],
      nodeNotes: { slot1: 'note.slotAsha' },
      packets: [{ id: 'k2', connectorId: 'hash-slot1', direction: 'forward', labelKey: 'packet.asha' }],
    },
    {
      id: 'lookup',
      descriptionKey: 'step.lookup', whyKey: 'why.lookup',
      activeNodes: ['slot1'],
      activeConnectors: ['key-hash', 'hash-slot1'],
      packets: [{ id: 'k3', connectorId: 'hash-slot1', direction: 'reverse', tone: 'response', labelKey: 'packet.value' }],
    },
    {
      id: 'collision',
      descriptionKey: 'step.collision', whyKey: 'why.collision',
      activeNodes: ['slot1'],
      nodeStates: { slot1: 'degraded' },
      nodeNotes: { key: 'note.keyMira', hash: 'note.hashMira', slot1: 'note.slotAshaMira' },
      packets: [{ id: 'k4', connectorId: 'hash-slot1', direction: 'forward', labelKey: 'packet.mira' }],
    },
    {
      id: 'loadFactor',
      descriptionKey: 'step.loadFactor', whyKey: 'why.loadFactor',
      activeNodes: ['slot0', 'slot2', 'slot3'],
      nodeNotes: { slot0: 'note.slotArjun', slot2: 'note.slotRavi', slot3: 'note.slotUma', hash: 'note.load' },
    },
    { id: 'cost', descriptionKey: 'step.cost', whyKey: 'why.cost', activeNodes: ['hash'], nodeStates: { slot1: 'healthy' } },
  ],
};
