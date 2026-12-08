import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'topic', kind: 'slot', x: 100, y: 190, labelKey: 'node.topic', noteKey: 'note.topic' },
      { id: 'c1', kind: 'server', x: 400, y: 70, labelKey: 'node.c1', noteKey: 'note.c1' },
      { id: 'c2', kind: 'server', x: 400, y: 310, labelKey: 'node.c2', noteKey: 'note.c2' },
      { id: 'coord', kind: 'tool', x: 700, y: 190, labelKey: 'node.coord', noteKey: 'note.coord' },
    ],
    connectors: [
      { id: 'topic-c1', from: 'topic', to: 'c1' },
      { id: 'topic-c2', from: 'topic', to: 'c2' },
      { id: 'c1-coord', from: 'c1', to: 'coord' },
      { id: 'c2-coord', from: 'c2', to: 'coord' },
    ],
    compact: { width: 360, height: 540, positions: { topic: { x: 180, y: 60 }, c1: { x: 90, y: 260 }, c2: { x: 270, y: 260 }, coord: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'assign', descriptionKey: 'step.assign', whyKey: 'why.assign', activeNodes: ["topic", "c1", "c2"], activeConnectors: ["topic-c1", "topic-c2"], nodeNotes: { c1: 'n.assign.c1', c2: 'n.assign.c2' } },
    { id: 'heartbeat', descriptionKey: 'step.heartbeat', whyKey: 'why.heartbeat', activeNodes: ["c1", "coord"], activeConnectors: ["c1-coord"], nodeNotes: { coord: 'n.heartbeat.coord' }, packets: [pk('heartbeat0', 'c1-coord', 'p.heartbeat.0', 'request', 'forward')] },
    { id: 'join', descriptionKey: 'step.join', whyKey: 'why.join', activeNodes: ["c2", "coord"], activeConnectors: ["c2-coord"], nodeNotes: { coord: 'n.join.coord' }, packets: [pk('join0', 'c2-coord', 'p.join.0', 'request', 'forward')] },
    { id: 'stuck', descriptionKey: 'step.stuck', whyKey: 'why.stuck', activeNodes: ["c1", "coord"], activeConnectors: ["c1-coord"], nodeNotes: { c1: 'n.stuck.c1' }, packets: [pk('stuck0', 'c1-coord', 'p.stuck.0', 'error', 'forward')] },
  ],
};
