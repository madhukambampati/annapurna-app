import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'asha', kind: 'person', x: 110, y: 70, labelKey: 'node.asha', noteKey: 'note.asha' },
      { id: 'ben', kind: 'person', x: 110, y: 190, labelKey: 'node.ben', noteKey: 'note.ben' },
      { id: 'chen', kind: 'person', x: 110, y: 310, labelKey: 'node.chen', noteKey: 'note.chen' },
      { id: 'kernel', kind: 'server', x: 400, y: 190, labelKey: 'node.kernel', noteKey: 'note.kernel' },
      { id: 'file', kind: 'file', x: 670, y: 190, labelKey: 'node.file', noteKey: 'note.mode640', stateLabelKeys: { degraded: 'state.changed' } },
    ],
    connectors: [
      { id: 'asha-kernel', from: 'asha', to: 'kernel' },
      { id: 'ben-kernel', from: 'ben', to: 'kernel' },
      { id: 'chen-kernel', from: 'chen', to: 'kernel' },
      { id: 'kernel-file', from: 'kernel', to: 'file' },
    ],
    compact: {
      width: 360,
      height: 600,
      positions: { asha: { x: 90, y: 70 }, ben: { x: 270, y: 70 }, chen: { x: 90, y: 330 }, kernel: { x: 270, y: 250 }, file: { x: 180, y: 520 } },
    },
  },
  steps: [
    { id: 'users', descriptionKey: 'step.users', whyKey: 'why.users', activeNodes: ['asha', 'ben', 'chen'] },
    { id: 'file', descriptionKey: 'step.file', whyKey: 'why.file', activeNodes: ['file'] },
    {
      id: 'owner', descriptionKey: 'step.owner', whyKey: 'why.owner', activeNodes: ['asha', 'kernel', 'file'], activeConnectors: ['asha-kernel', 'kernel-file'],
      nodeNotes: { kernel: 'note.ownerBits' }, packets: [pk('o1', 'asha-kernel', 'packet.write'), pk('o2', 'kernel-file', 'packet.allowed')],
    },
    {
      id: 'group', descriptionKey: 'step.group', whyKey: 'why.group', activeNodes: ['ben', 'kernel'], activeConnectors: ['ben-kernel'],
      nodeNotes: { kernel: 'note.groupBits' }, packets: [pk('g1', 'ben-kernel', 'packet.write'), pk('g2', 'ben-kernel', 'packet.denied', 'error', 'reverse')],
    },
    {
      id: 'others', descriptionKey: 'step.others', whyKey: 'why.others', activeNodes: ['chen', 'kernel'], activeConnectors: ['chen-kernel'],
      nodeNotes: { kernel: 'note.otherBits' }, packets: [pk('c1', 'chen-kernel', 'packet.read'), pk('c2', 'chen-kernel', 'packet.denied', 'error', 'reverse')],
    },
    {
      id: 'chmod', descriptionKey: 'step.chmod', whyKey: 'why.chmod', activeNodes: ['asha', 'kernel', 'file'], activeConnectors: ['asha-kernel', 'kernel-file'],
      nodeStates: { file: 'degraded' }, nodeNotes: { file: 'note.mode660' }, packets: [pk('m1', 'asha-kernel', 'packet.chmod'), pk('m2', 'kernel-file', 'packet.chmod')],
    },
    {
      id: 'groupAgain', descriptionKey: 'step.groupAgain', whyKey: 'why.groupAgain', activeNodes: ['ben', 'kernel', 'file'], activeConnectors: ['ben-kernel', 'kernel-file'],
      nodeNotes: { file: 'note.mode660', kernel: 'note.groupBits2' }, packets: [pk('b1', 'ben-kernel', 'packet.write'), pk('b2', 'kernel-file', 'packet.allowed')],
    },
    {
      id: 'root', descriptionKey: 'step.root', whyKey: 'why.root', activeNodes: ['kernel', 'file'], activeConnectors: ['kernel-file'],
      nodeNotes: { kernel: 'note.root', file: 'note.mode660' }, packets: [pk('r1', 'kernel-file', 'packet.sudo')],
    },
  ],
};
