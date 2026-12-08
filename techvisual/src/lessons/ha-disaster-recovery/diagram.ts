import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'users', kind: 'client', x: 100, y: 190, labelKey: 'node.users', noteKey: 'note.users' },
      { id: 'za', kind: 'cluster', x: 400, y: 70, labelKey: 'node.za', noteKey: 'note.za' },
      { id: 'zb', kind: 'cluster', x: 400, y: 310, labelKey: 'node.zb', noteKey: 'note.zb' },
      { id: 'dr', kind: 'cluster', x: 700, y: 190, labelKey: 'node.dr', noteKey: 'note.dr' },
    ],
    connectors: [
      { id: 'users-za', from: 'users', to: 'za' },
      { id: 'users-zb', from: 'users', to: 'zb' },
      { id: 'za-dr', from: 'za', to: 'dr' },
      { id: 'zb-dr', from: 'zb', to: 'dr' },
    ],
    compact: { width: 360, height: 540, positions: { users: { x: 180, y: 60 }, za: { x: 90, y: 260 }, zb: { x: 270, y: 260 }, dr: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'spread', descriptionKey: 'step.spread', whyKey: 'why.spread', activeNodes: ["users", "za", "zb"], activeConnectors: ["users-za", "users-zb"], nodeNotes: { za: 'n.spread.za', zb: 'n.spread.zb' }, packets: [pk('spread0', 'users-za', 'p.spread.0', 'request', 'forward'), pk('spread1', 'users-zb', 'p.spread.1', 'request', 'forward')] },
    { id: 'zoneFail', descriptionKey: 'step.zoneFail', whyKey: 'why.zoneFail', activeNodes: ["users", "zb"], activeConnectors: ["users-zb"], nodeNotes: { za: 'n.zoneFail.za', zb: 'n.zoneFail.zb' }, packets: [pk('zoneFail0', 'users-za', 'p.zoneFail.0', 'error', 'forward')] },
    { id: 'replicate', descriptionKey: 'step.replicate', whyKey: 'why.replicate', activeNodes: ["zb", "dr"], activeConnectors: ["zb-dr"], nodeNotes: { dr: 'n.replicate.dr' }, packets: [pk('replicate0', 'zb-dr', 'p.replicate.0', 'request', 'forward')] },
    { id: 'regionFail', descriptionKey: 'step.regionFail', whyKey: 'why.regionFail', activeNodes: ["users", "dr"], activeConnectors: ["za-dr"], nodeNotes: { dr: 'n.regionFail.dr' }, packets: [pk('regionFail0', 'za-dr', 'p.regionFail.0', 'request', 'forward')] },
  ],
};
