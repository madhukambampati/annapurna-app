import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request'): Packet => ({ id, connectorId, direction: 'forward', tone, labelKey });
const pods = ['p1', 'p2', 'p3'] as const;

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 360,
    tallNodes: true,
    nodes: [
      { id: 'you', kind: 'client', x: 90, y: 180, labelKey: 'node.you', noteKey: 'note.apply' },
      { id: 'dep', kind: 'cluster', x: 280, y: 180, labelKey: 'node.dep', noteKey: 'note.want3' },
      { id: 'rs', kind: 'container', x: 460, y: 180, labelKey: 'node.rs', noteKey: 'note.none' },
      { id: 'p1', kind: 'pod', x: 660, y: 60, labelKey: 'node.p1', noteKey: 'note.pending', hidden: true },
      { id: 'p2', kind: 'pod', x: 660, y: 180, labelKey: 'node.p2', noteKey: 'note.pending', hidden: true },
      { id: 'p3', kind: 'pod', x: 660, y: 300, labelKey: 'node.p3', noteKey: 'note.pending', hidden: true },
    ],
    connectors: [
      { id: 'you-dep', from: 'you', to: 'dep' },
      { id: 'dep-rs', from: 'dep', to: 'rs' },
      { id: 'rs-p1', from: 'rs', to: 'p1' },
      { id: 'rs-p2', from: 'rs', to: 'p2' },
      { id: 'rs-p3', from: 'rs', to: 'p3' },
    ],
    compact: {
      width: 360,
      height: 620,
      positions: { you: { x: 90, y: 70 }, dep: { x: 270, y: 70 }, rs: { x: 180, y: 230 }, p1: { x: 90, y: 400 }, p2: { x: 270, y: 400 }, p3: { x: 180, y: 560 } },
    },
  },
  steps: [
    { id: 'apply', descriptionKey: 'step.apply', whyKey: 'why.apply', activeNodes: ['you', 'dep'], activeConnectors: ['you-dep'], packets: [pk('m', 'you-dep', 'packet.manifest')] },
    { id: 'rs', descriptionKey: 'step.rs', whyKey: 'why.rs', activeNodes: ['dep', 'rs'], activeConnectors: ['dep-rs'], packets: [pk('t', 'dep-rs', 'packet.template')], nodeNotes: { rs: 'note.have0' } },
    {
      id: 'create',
      descriptionKey: 'step.create',
      whyKey: 'why.create',
      activeNodes: ['rs', ...pods],
      activeConnectors: ['rs-p1', 'rs-p2', 'rs-p3'],
      nodeVisibility: { p1: true, p2: true, p3: true },
      nodeStates: { p1: 'degraded', p2: 'degraded', p3: 'degraded' },
      packets: pods.map((p) => pk(`c${p}`, `rs-${p}`, 'packet.create')),
    },
    { id: 'running', descriptionKey: 'step.running', whyKey: 'why.running', activeNodes: ['rs', ...pods], nodeStates: { p1: 'healthy', p2: 'healthy', p3: 'healthy' }, nodeNotes: { p1: 'note.running', p2: 'note.running', p3: 'note.running', rs: 'note.have3' } },
    { id: 'lost', descriptionKey: 'step.lost', whyKey: 'why.lost', activeNodes: ['p2', 'rs'], nodeStates: { p2: 'down' }, nodeNotes: { p2: 'note.deleted', rs: 'note.have2' } },
    { id: 'replace', descriptionKey: 'step.replace', whyKey: 'why.replace', activeNodes: ['rs', 'p2'], activeConnectors: ['rs-p2'], packets: [pk('r', 'rs-p2', 'packet.create')], nodeStates: { p2: 'degraded' }, nodeNotes: { p2: 'note.newName' } },
    { id: 'healed', descriptionKey: 'step.healed', whyKey: 'why.healed', activeNodes: ['dep', 'rs', ...pods], nodeStates: { p2: 'healthy' }, nodeNotes: { p2: 'note.runningNew', rs: 'note.have3' } },
    { id: 'change', descriptionKey: 'step.change', whyKey: 'why.change', activeNodes: ['you', 'dep'], activeConnectors: ['you-dep'], packets: [pk('i', 'you-dep', 'packet.newImage')], nodeNotes: { dep: 'note.newTemplate' } },
  ],
};
