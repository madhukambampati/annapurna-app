import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 340,
    tallNodes: true,
    nodes: [
      { id: 'alice', kind: 'client', x: 80, y: 80, labelKey: 'node.alice' },
      { id: 'ci', kind: 'tool', x: 80, y: 270, labelKey: 'node.ci' },
      { id: 'backend', kind: 'database', x: 370, y: 170, labelKey: 'node.backend', noteKey: 'note.serial' },
      { id: 'lock', kind: 'slot', x: 370, y: 300, labelKey: 'node.lock' },
      { id: 'cloud', kind: 'cluster', x: 660, y: 80, labelKey: 'node.cloud' },
    ],
    connectors: [
      { id: 'a-b', from: 'alice', to: 'backend' },
      { id: 'c-b', from: 'ci', to: 'backend' },
      { id: 'b-l', from: 'backend', to: 'lock' },
      { id: 'a-c', from: 'alice', to: 'cloud' },
    ],
    compact: {
      width: 360,
      height: 560,
      positions: { alice: { x: 90, y: 70 }, ci: { x: 280, y: 70 }, backend: { x: 90, y: 240 }, lock: { x: 90, y: 420 }, cloud: { x: 280, y: 240 } },
    },
  },
  steps: [
    { id: 'lock', descriptionKey: 'step.lock', whyKey: 'why.lock', activeNodes: ['alice', 'backend', 'lock'], activeConnectors: ['a-b', 'b-l'], packets: [pk('a', 'a-b', 'packet.acquire')], nodeNotes: { lock: 'note.heldAlice' } },
    { id: 'read', descriptionKey: 'step.read', whyKey: 'why.read', activeNodes: ['alice', 'backend'], activeConnectors: ['a-b'], packets: [pk('b', 'a-b', 'packet.state', 'response', 'reverse')], nodeNotes: { alice: 'note.refresh' } },
    { id: 'blocked', descriptionKey: 'step.blocked', whyKey: 'why.blocked', activeNodes: ['ci', 'backend', 'lock'], activeConnectors: ['c-b'], packets: [pk('c', 'c-b', 'packet.acquire'), pk('d', 'c-b', 'packet.locked', 'error', 'reverse')], nodeNotes: { ci: 'note.waiting' } },
    { id: 'apply', descriptionKey: 'step.apply', whyKey: 'why.apply', activeNodes: ['alice', 'cloud'], activeConnectors: ['a-c'], packets: [pk('e', 'a-c', 'packet.create')], nodeNotes: { cloud: 'note.created' } },
    { id: 'write', descriptionKey: 'step.write', whyKey: 'why.write', activeNodes: ['alice', 'backend'], activeConnectors: ['a-b'], packets: [pk('f', 'a-b', 'packet.newState')], nodeNotes: { backend: 'note.serial2' } },
    { id: 'release', descriptionKey: 'step.release', whyKey: 'why.release', activeNodes: ['backend', 'lock'], activeConnectors: ['b-l'], nodeNotes: { lock: 'note.free' } },
    { id: 'ci', descriptionKey: 'step.ci', whyKey: 'why.ci', activeNodes: ['ci', 'backend', 'lock'], activeConnectors: ['c-b', 'b-l'], packets: [pk('g', 'c-b', 'packet.acquire'), pk('h', 'c-b', 'packet.state', 'response', 'reverse')], nodeNotes: { lock: 'note.heldCi', ci: 'note.noChanges' } },
  ],
};
