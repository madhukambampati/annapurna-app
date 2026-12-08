import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'client', kind: 'client', x: 100, y: 190, labelKey: 'node.client', noteKey: 'note.client' },
      { id: 'leader', kind: 'database', x: 400, y: 70, labelKey: 'node.leader', noteKey: 'note.leader' },
      { id: 'f1', kind: 'database', x: 400, y: 310, labelKey: 'node.f1', noteKey: 'note.f1' },
      { id: 'f2', kind: 'database', x: 700, y: 190, labelKey: 'node.f2', noteKey: 'note.f2' },
    ],
    connectors: [
      { id: 'client-leader', from: 'client', to: 'leader' },
      { id: 'client-f1', from: 'client', to: 'f1' },
      { id: 'leader-f2', from: 'leader', to: 'f2' },
      { id: 'f1-f2', from: 'f1', to: 'f2' },
    ],
    compact: { width: 360, height: 540, positions: { client: { x: 180, y: 60 }, leader: { x: 90, y: 260 }, f1: { x: 270, y: 260 }, f2: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'write', descriptionKey: 'step.write', whyKey: 'why.write', activeNodes: ["client", "leader"], activeConnectors: ["client-leader", "leader-f2"], nodeNotes: { leader: 'n.write.leader' }, packets: [pk('write0', 'client-leader', 'p.write.0', 'request', 'forward'), pk('write1', 'leader-f2', 'p.write.1', 'request', 'forward')] },
    { id: 'lag', descriptionKey: 'step.lag', whyKey: 'why.lag', activeNodes: ["leader", "f2"], activeConnectors: ["leader-f2"], nodeNotes: { f2: 'n.lag.f2' } },
    { id: 'staleRead', descriptionKey: 'step.staleRead', whyKey: 'why.staleRead', activeNodes: ["client", "f1", "f2"], activeConnectors: ["client-f1"], nodeNotes: { client: 'n.staleRead.client' }, packets: [pk('staleRead0', 'client-f1', 'p.staleRead.0', 'error', 'forward')] },
    { id: 'quorum', descriptionKey: 'step.quorum', whyKey: 'why.quorum', activeNodes: ["leader", "f1", "f2"], activeConnectors: ["client-leader", "client-f1"], nodeNotes: { leader: 'n.quorum.leader', f1: 'n.quorum.f1' } },
    { id: 'partition', descriptionKey: 'step.partition', whyKey: 'why.partition', activeNodes: ["f1", "f2"], activeConnectors: ["f1-f2"], nodeNotes: { f2: 'n.partition.f2' }, packets: [pk('partition0', 'f1-f2', 'p.partition.0', 'error', 'forward')] },
  ],
};
