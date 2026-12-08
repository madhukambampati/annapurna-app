import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'input', kind: 'file', x: 100, y: 190, labelKey: 'node.input', noteKey: 'note.input' },
      { id: 'hash', kind: 'function', x: 400, y: 70, labelKey: 'node.hash', noteKey: 'note.hash' },
      { id: 'enc', kind: 'function', x: 400, y: 310, labelKey: 'node.enc', noteKey: 'note.enc' },
      { id: 'store', kind: 'database', x: 700, y: 190, labelKey: 'node.store', noteKey: 'note.store' },
    ],
    connectors: [
      { id: 'input-hash', from: 'input', to: 'hash' },
      { id: 'input-enc', from: 'input', to: 'enc' },
      { id: 'hash-store', from: 'hash', to: 'store' },
      { id: 'enc-store', from: 'enc', to: 'store' },
    ],
    compact: { width: 360, height: 540, positions: { input: { x: 180, y: 60 }, hash: { x: 90, y: 260 }, enc: { x: 270, y: 260 }, store: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'hash', descriptionKey: 'step.hash', whyKey: 'why.hash', activeNodes: ["input", "hash"], activeConnectors: ["input-hash"], nodeNotes: { hash: 'n.hash.hash' }, packets: [pk('hash0', 'input-hash', 'p.hash.0', 'request', 'forward')] },
    { id: 'password', descriptionKey: 'step.password', whyKey: 'why.password', activeNodes: ["hash", "store"], activeConnectors: ["hash-store"], nodeNotes: { store: 'n.password.store' }, packets: [pk('password0', 'hash-store', 'p.password.0', 'request', 'forward')] },
    { id: 'encrypt', descriptionKey: 'step.encrypt', whyKey: 'why.encrypt', activeNodes: ["input", "enc"], activeConnectors: ["input-enc"], nodeNotes: { enc: 'n.encrypt.enc' }, packets: [pk('encrypt0', 'input-enc', 'p.encrypt.0', 'request', 'forward')] },
    { id: 'keys', descriptionKey: 'step.keys', whyKey: 'why.keys', activeNodes: ["enc", "store"], activeConnectors: ["enc-store"], nodeNotes: { store: 'n.keys.store' }, packets: [pk('keys0', 'enc-store', 'p.keys.0', 'request', 'forward')] },
  ],
};
