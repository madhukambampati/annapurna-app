import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'hostA', kind: 'client', x: 100, y: 80, labelKey: 'node.hostA', noteKey: 'note.hostA' },
      { id: 'hostB', kind: 'client', x: 100, y: 300, labelKey: 'node.hostB', noteKey: 'note.hostB' },
      { id: 'router', kind: 'server', x: 400, y: 190, labelKey: 'node.router', noteKey: 'note.router' },
      { id: 'hostC', kind: 'server', x: 680, y: 190, labelKey: 'node.hostC', noteKey: 'note.hostC' },
    ],
    connectors: [
      { id: 'hostA-hostB', from: 'hostA', to: 'hostB' },
      { id: 'hostA-router', from: 'hostA', to: 'router' },
      { id: 'router-hostC', from: 'router', to: 'hostC' },
    ],
    compact: { width: 360, height: 540, positions: { hostA: { x: 90, y: 70 }, hostB: { x: 270, y: 70 }, router: { x: 180, y: 270 }, hostC: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'address', descriptionKey: 'step.address', whyKey: 'why.address', activeNodes: ['hostA'], nodeNotes: { hostA: 'note.prefix' } },
    { id: 'local', descriptionKey: 'step.local', whyKey: 'why.local', activeNodes: ['hostA', 'hostB'], activeConnectors: ['hostA-hostB'], nodeNotes: { hostA: 'note.sameNet' }, packets: [pk('l', 'hostA-hostB', 'packet.direct')] },
    { id: 'remote', descriptionKey: 'step.remote', whyKey: 'why.remote', activeNodes: ['hostA', 'router'], activeConnectors: ['hostA-router'], nodeNotes: { hostA: 'note.otherNet' }, packets: [pk('g', 'hostA-router', 'packet.toC')] },
    { id: 'forward', descriptionKey: 'step.forward', whyKey: 'why.forward', activeNodes: ['router', 'hostC'], activeConnectors: ['router-hostC'], nodeNotes: { router: 'note.table' }, packets: [pk('f', 'router-hostC', 'packet.toC')] },
    { id: 'reply', descriptionKey: 'step.reply', whyKey: 'why.reply', activeNodes: ['hostC', 'router', 'hostA'], activeConnectors: ['router-hostC', 'hostA-router'], packets: [pk('r1', 'router-hostC', 'packet.reply', 'response', 'reverse'), pk('r2', 'hostA-router', 'packet.reply', 'response', 'reverse')] },
  ],
};
