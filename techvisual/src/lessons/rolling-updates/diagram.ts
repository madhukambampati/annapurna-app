import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request'): Packet => ({ id, connectorId, direction: 'forward', tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 360,
    tallNodes: true,
    nodes: [
      { id: 'dep', kind: 'cluster', x: 90, y: 180, labelKey: 'node.dep', noteKey: 'note.v1' },
      { id: 'rsOld', kind: 'container', x: 300, y: 80, labelKey: 'node.rsOld', noteKey: 'note.full' },
      { id: 'rsNew', kind: 'container', x: 300, y: 280, labelKey: 'node.rsNew', noteKey: 'note.zero' },
      { id: 'svc', kind: 'loadBalancer', x: 520, y: 180, labelKey: 'node.svc' },
      { id: 'users', kind: 'client', x: 690, y: 180, labelKey: 'node.users' },
    ],
    connectors: [
      { id: 'dep-old', from: 'dep', to: 'rsOld' },
      { id: 'dep-new', from: 'dep', to: 'rsNew' },
      { id: 'svc-old', from: 'svc', to: 'rsOld' },
      { id: 'svc-new', from: 'svc', to: 'rsNew', hidden: true },
      { id: 'users-svc', from: 'users', to: 'svc' },
    ],
    compact: {
      width: 360,
      height: 560,
      positions: { dep: { x: 180, y: 70 }, rsOld: { x: 90, y: 220 }, rsNew: { x: 270, y: 220 }, svc: { x: 180, y: 380 }, users: { x: 180, y: 510 } },
    },
  },
  steps: [
    { id: 'steady', descriptionKey: 'step.steady', whyKey: 'why.steady', activeNodes: ['users', 'svc', 'rsOld'], activeConnectors: ['users-svc', 'svc-old'], packets: [pk('u', 'users-svc', 'packet.req'), pk('o', 'svc-old', 'packet.req')] },
    { id: 'change', descriptionKey: 'step.change', whyKey: 'why.change', activeNodes: ['dep'], nodeNotes: { dep: 'note.v2' } },
    { id: 'surge', descriptionKey: 'step.surge', whyKey: 'why.surge', activeNodes: ['dep', 'rsNew'], activeConnectors: ['dep-new'], packets: [pk('s', 'dep-new', 'packet.scaleUp')], nodeStates: { rsNew: 'degraded' }, nodeNotes: { rsNew: 'note.oneStarting' } },
    { id: 'ready1', descriptionKey: 'step.ready1', whyKey: 'why.ready1', activeNodes: ['rsNew', 'svc'], nodeStates: { rsNew: 'healthy' }, nodeNotes: { rsNew: 'note.oneReady' }, connectorVisibility: { 'svc-new': true } },
    { id: 'down1', descriptionKey: 'step.down1', whyKey: 'why.down1', activeNodes: ['dep', 'rsOld'], activeConnectors: ['dep-old'], packets: [pk('d', 'dep-old', 'packet.scaleDown')], nodeNotes: { rsOld: 'note.less' } },
    { id: 'repeat', descriptionKey: 'step.repeat', whyKey: 'why.repeat', activeNodes: ['rsOld', 'rsNew', 'svc'], activeConnectors: ['svc-old', 'svc-new'], packets: [pk('a', 'svc-old', 'packet.req'), pk('b', 'svc-new', 'packet.req')], nodeNotes: { rsOld: 'note.zero', rsNew: 'note.full' } },
    { id: 'done', descriptionKey: 'step.done', whyKey: 'why.done', activeNodes: ['svc', 'rsNew'], activeConnectors: ['svc-new', 'users-svc'], packets: [pk('n', 'svc-new', 'packet.req')], connectorVisibility: { 'svc-old': false } },
    { id: 'bad', descriptionKey: 'step.bad', whyKey: 'why.bad', activeNodes: ['rsNew', 'users'], nodeStates: { rsNew: 'down' }, nodeNotes: { rsNew: 'note.errors' }, packets: [pk('e', 'svc-new', 'packet.err', 'error')] },
    { id: 'undo', descriptionKey: 'step.undo', whyKey: 'why.undo', activeNodes: ['dep', 'rsOld'], activeConnectors: ['dep-old'], packets: [pk('un', 'dep-old', 'packet.scaleUp')], nodeNotes: { dep: 'note.v1', rsOld: 'note.full' }, nodeStates: { rsOld: 'healthy' }, connectorVisibility: { 'svc-old': true } },
    { id: 'restored', descriptionKey: 'step.restored', whyKey: 'why.restored', activeNodes: ['svc', 'rsOld'], activeConnectors: ['svc-old', 'users-svc'], packets: [pk('r', 'svc-old', 'packet.req')], nodeNotes: { rsNew: 'note.zero' }, nodeStates: { rsNew: 'healthy' }, connectorVisibility: { 'svc-new': false } },
  ],
};
