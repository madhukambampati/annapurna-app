import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'control', kind: 'client', x: 100, y: 190, labelKey: 'node.control', noteKey: 'note.control' },
      { id: 'inv', kind: 'checklist', x: 400, y: 70, labelKey: 'node.inv', noteKey: 'note.inv' },
      { id: 'play', kind: 'file', x: 400, y: 310, labelKey: 'node.play', noteKey: 'note.play' },
      { id: 'hosts', kind: 'cluster', x: 700, y: 190, labelKey: 'node.hosts', noteKey: 'note.hosts' },
    ],
    connectors: [
      { id: 'control-inv', from: 'control', to: 'inv' },
      { id: 'control-play', from: 'control', to: 'play' },
      { id: 'inv-hosts', from: 'inv', to: 'hosts' },
      { id: 'play-hosts', from: 'play', to: 'hosts' },
    ],
    compact: { width: 360, height: 540, positions: { control: { x: 180, y: 60 }, inv: { x: 90, y: 260 }, play: { x: 270, y: 260 }, hosts: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'inventory', descriptionKey: 'step.inventory', whyKey: 'why.inventory', activeNodes: ["control", "inv"], activeConnectors: ["control-inv"], nodeNotes: { inv: 'n.inventory.inv' }, packets: [pk('inventory0', 'control-inv', 'p.inventory.0', 'request', 'reverse')] },
    { id: 'play', descriptionKey: 'step.play', whyKey: 'why.play', activeNodes: ["control", "play"], activeConnectors: ["control-play"], nodeNotes: { play: 'n.play.play' } },
    { id: 'push', descriptionKey: 'step.push', whyKey: 'why.push', activeNodes: ["inv", "hosts"], activeConnectors: ["inv-hosts"], nodeNotes: { hosts: 'n.push.hosts' }, packets: [pk('push0', 'inv-hosts', 'p.push.0', 'request', 'forward')] },
    { id: 'handler', descriptionKey: 'step.handler', whyKey: 'why.handler', activeNodes: ["play", "hosts"], activeConnectors: ["play-hosts"], nodeNotes: { hosts: 'n.handler.hosts' }, packets: [pk('handler0', 'play-hosts', 'p.handler.0', 'request', 'forward')] },
  ],
};
