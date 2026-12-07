import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 340,
    tallNodes: true,
    nodes: [
      { id: 'sched', kind: 'cluster', x: 90, y: 80, labelKey: 'node.sched' },
      { id: 'node', kind: 'server', x: 300, y: 80, labelKey: 'node.node', noteKey: 'note.nodeFree' },
      { id: 'kubelet', kind: 'tool', x: 300, y: 260, labelKey: 'node.kubelet' },
      { id: 'pod', kind: 'pod', x: 520, y: 170, labelKey: 'node.pod' },
      { id: 'svc', kind: 'loadBalancer', x: 690, y: 80, labelKey: 'node.svc' },
      { id: 'users', kind: 'client', x: 690, y: 280, labelKey: 'node.users' },
    ],
    connectors: [
      { id: 'sched-node', from: 'sched', to: 'node' },
      { id: 'node-kubelet', from: 'node', to: 'kubelet' },
      { id: 'kubelet-pod', from: 'kubelet', to: 'pod' },
      { id: 'svc-pod', from: 'svc', to: 'pod' },
      { id: 'users-svc', from: 'users', to: 'svc' },
    ],
    compact: {
      width: 360,
      height: 560,
      positions: { sched: { x: 90, y: 70 }, node: { x: 270, y: 70 }, kubelet: { x: 90, y: 230 }, pod: { x: 270, y: 300 }, svc: { x: 180, y: 430 }, users: { x: 180, y: 530 } },
    },
  },
  steps: [
    { id: 'request', descriptionKey: 'step.request', whyKey: 'why.request', activeNodes: ['sched', 'node'], activeConnectors: ['sched-node'], packets: [pk('r', 'sched-node', 'packet.fits')], nodeNotes: { node: 'note.reserved' } },
    { id: 'start', descriptionKey: 'step.start', whyKey: 'why.start', activeNodes: ['kubelet', 'pod'], activeConnectors: ['node-kubelet', 'kubelet-pod'], packets: [pk('s', 'kubelet-pod', 'packet.start')], nodeStates: { pod: 'degraded' }, nodeNotes: { pod: 'note.starting' } },
    { id: 'startup', descriptionKey: 'step.startup', whyKey: 'why.startup', activeNodes: ['kubelet', 'pod'], activeConnectors: ['kubelet-pod'], packets: [pk('sp', 'kubelet-pod', 'packet.startup')], nodeNotes: { pod: 'note.warming' } },
    { id: 'ready', descriptionKey: 'step.ready', whyKey: 'why.ready', activeNodes: ['kubelet', 'pod', 'svc'], activeConnectors: ['kubelet-pod', 'svc-pod'], packets: [pk('rd', 'kubelet-pod', 'packet.ready'), pk('ok', 'kubelet-pod', 'packet.ok', 'response', 'reverse')], nodeStates: { pod: 'healthy' }, nodeNotes: { pod: 'note.ready', svc: 'note.endpoint' } },
    { id: 'traffic', descriptionKey: 'step.traffic', whyKey: 'why.traffic', activeNodes: ['users', 'svc', 'pod'], activeConnectors: ['users-svc', 'svc-pod'], packets: [pk('t1', 'users-svc', 'packet.req'), pk('t2', 'svc-pod', 'packet.req')] },
    { id: 'notready', descriptionKey: 'step.notready', whyKey: 'why.notready', activeNodes: ['kubelet', 'pod', 'svc'], activeConnectors: ['kubelet-pod'], packets: [pk('nr', 'kubelet-pod', 'packet.ready'), pk('nf', 'kubelet-pod', 'packet.fail', 'error', 'reverse')], nodeStates: { pod: 'degraded' }, nodeNotes: { pod: 'note.dbSlow', svc: 'note.removed' }, connectorVisibility: { 'svc-pod': false } },
    { id: 'back', descriptionKey: 'step.back', whyKey: 'why.back', activeNodes: ['pod', 'svc'], nodeStates: { pod: 'healthy' }, nodeNotes: { pod: 'note.ready', svc: 'note.endpoint' }, connectorVisibility: { 'svc-pod': true } },
    { id: 'hang', descriptionKey: 'step.hang', whyKey: 'why.hang', activeNodes: ['kubelet', 'pod'], activeConnectors: ['kubelet-pod'], packets: [pk('lv', 'kubelet-pod', 'packet.live'), pk('lf', 'kubelet-pod', 'packet.fail', 'error', 'reverse')], nodeStates: { pod: 'down' }, nodeNotes: { pod: 'note.deadlock' } },
    { id: 'restart', descriptionKey: 'step.restart', whyKey: 'why.restart', activeNodes: ['kubelet', 'pod'], activeConnectors: ['kubelet-pod'], packets: [pk('rs', 'kubelet-pod', 'packet.restart')], nodeStates: { pod: 'healthy' }, nodeNotes: { pod: 'note.restarted' } },
    { id: 'oom', descriptionKey: 'step.oom', whyKey: 'why.oom', activeNodes: ['node', 'pod'], nodeStates: { pod: 'down' }, nodeNotes: { pod: 'note.oom' } },
    { id: 'backoff', descriptionKey: 'step.backoff', whyKey: 'why.backoff', activeNodes: ['kubelet', 'pod'], activeConnectors: ['kubelet-pod'], packets: [pk('b', 'kubelet-pod', 'packet.restart')], nodeNotes: { pod: 'note.backoff' } },
  ],
};
