import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 340,
    tallNodes: true,
    nodes: [
      { id: 'users', kind: 'client', x: 80, y: 90, labelKey: 'node.users', noteKey: 'note.rpsLow' },
      { id: 'pods', kind: 'pod', x: 300, y: 90, labelKey: 'node.pods', noteKey: 'note.two40' },
      { id: 'metrics', kind: 'database', x: 520, y: 90, labelKey: 'node.metrics' },
      { id: 'hpa', kind: 'tool', x: 520, y: 260, labelKey: 'node.hpa', noteKey: 'note.target' },
      { id: 'deploy', kind: 'cluster', x: 300, y: 260, labelKey: 'node.deploy', noteKey: 'note.replicas2' },
    ],
    connectors: [
      { id: 'u-p', from: 'users', to: 'pods' },
      { id: 'p-m', from: 'pods', to: 'metrics' },
      { id: 'm-h', from: 'metrics', to: 'hpa' },
      { id: 'h-d', from: 'hpa', to: 'deploy' },
      { id: 'd-p', from: 'deploy', to: 'pods' },
    ],
    compact: {
      width: 360,
      height: 520,
      positions: { users: { x: 90, y: 70 }, pods: { x: 270, y: 70 }, metrics: { x: 270, y: 240 }, hpa: { x: 270, y: 420 }, deploy: { x: 90, y: 330 } },
    },
  },
  steps: [
    { id: 'steady', descriptionKey: 'step.steady', whyKey: 'why.steady', activeNodes: ['users', 'pods'], activeConnectors: ['u-p'], packets: [pk('a', 'u-p', 'packet.req')] },
    { id: 'rise', descriptionKey: 'step.rise', whyKey: 'why.rise', activeNodes: ['users', 'pods'], activeConnectors: ['u-p'], packets: [pk('b', 'u-p', 'packet.req'), pk('c', 'u-p', 'packet.req')], nodeStates: { pods: 'degraded' }, nodeNotes: { users: 'note.rpsHigh', pods: 'note.two90' } },
    { id: 'measure', descriptionKey: 'step.measure', whyKey: 'why.measure', activeNodes: ['pods', 'metrics', 'hpa'], activeConnectors: ['p-m', 'm-h'], packets: [pk('d', 'p-m', 'packet.cpu'), pk('e', 'm-h', 'packet.avg90')] },
    { id: 'compute', descriptionKey: 'step.compute', whyKey: 'why.compute', activeNodes: ['hpa'], nodeNotes: { hpa: 'note.formula' } },
    { id: 'scale', descriptionKey: 'step.scale', whyKey: 'why.scale', activeNodes: ['hpa', 'deploy'], activeConnectors: ['h-d'], packets: [pk('f', 'h-d', 'packet.replicas3')], nodeNotes: { deploy: 'note.replicas3' } },
    { id: 'start', descriptionKey: 'step.start', whyKey: 'why.start', activeNodes: ['deploy', 'pods'], activeConnectors: ['d-p'], packets: [pk('g', 'd-p', 'packet.newPod')], nodeNotes: { pods: 'note.starting' } },
    { id: 'balanced', descriptionKey: 'step.balanced', whyKey: 'why.balanced', activeNodes: ['users', 'pods'], activeConnectors: ['u-p'], packets: [pk('h', 'u-p', 'packet.req')], nodeStates: { pods: 'healthy' }, nodeNotes: { pods: 'note.three60', hpa: 'note.target' } },
    { id: 'drop', descriptionKey: 'step.drop', whyKey: 'why.drop', activeNodes: ['users', 'pods', 'hpa'], nodeNotes: { users: 'note.rpsQuiet', pods: 'note.three20', hpa: 'note.waiting' } },
    { id: 'down', descriptionKey: 'step.down', whyKey: 'why.down', activeNodes: ['hpa', 'deploy', 'pods'], activeConnectors: ['h-d', 'd-p'], packets: [pk('i', 'h-d', 'packet.replicas2')], nodeNotes: { deploy: 'note.replicas2', pods: 'note.two30', hpa: 'note.target' } },
  ],
};
