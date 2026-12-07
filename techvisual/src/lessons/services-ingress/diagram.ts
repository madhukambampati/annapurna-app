import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 340,
    tallNodes: true,
    nodes: [
      { id: 'user', kind: 'client', x: 70, y: 170, labelKey: 'node.user' },
      { id: 'lb', kind: 'loadBalancer', x: 230, y: 170, labelKey: 'node.lb', noteKey: 'note.publicIp' },
      { id: 'ingress', kind: 'server', x: 400, y: 170, labelKey: 'node.ingress' },
      { id: 'svc', kind: 'api', x: 570, y: 170, labelKey: 'node.svc', noteKey: 'note.clusterIp' },
      { id: 'pod1', kind: 'pod', x: 730, y: 90, labelKey: 'node.pod1' },
      { id: 'pod2', kind: 'pod', x: 730, y: 250, labelKey: 'node.pod2' },
    ],
    connectors: [
      { id: 'u-l', from: 'user', to: 'lb' },
      { id: 'l-i', from: 'lb', to: 'ingress' },
      { id: 'i-s', from: 'ingress', to: 'svc' },
      { id: 's-p1', from: 'svc', to: 'pod1' },
      { id: 's-p2', from: 'svc', to: 'pod2' },
    ],
    compact: {
      width: 360,
      height: 600,
      positions: { user: { x: 90, y: 60 }, lb: { x: 270, y: 60 }, ingress: { x: 180, y: 210 }, svc: { x: 180, y: 360 }, pod1: { x: 90, y: 510 }, pod2: { x: 270, y: 510 } },
    },
  },
  steps: [
    { id: 'dns', descriptionKey: 'step.dns', whyKey: 'why.dns', activeNodes: ['user', 'lb'], activeConnectors: ['u-l'], packets: [pk('a', 'u-l', 'packet.get')] },
    { id: 'controller', descriptionKey: 'step.controller', whyKey: 'why.controller', activeNodes: ['lb', 'ingress'], activeConnectors: ['l-i'], packets: [pk('b', 'l-i', 'packet.get')], nodeNotes: { ingress: 'note.rule' } },
    { id: 'service', descriptionKey: 'step.service', whyKey: 'why.service', activeNodes: ['ingress', 'svc'], activeConnectors: ['i-s'], packets: [pk('c', 'i-s', 'packet.toSvc')], nodeNotes: { svc: 'note.selector' } },
    { id: 'endpoints', descriptionKey: 'step.endpoints', whyKey: 'why.endpoints', activeNodes: ['svc', 'pod1', 'pod2'], nodeNotes: { svc: 'note.endpoints', pod1: 'note.ready', pod2: 'note.ready' } },
    { id: 'pick', descriptionKey: 'step.pick', whyKey: 'why.pick', activeNodes: ['svc', 'pod2'], activeConnectors: ['s-p2'], packets: [pk('d', 's-p2', 'packet.toPod')], nodeNotes: { pod2: 'note.port' } },
    { id: 'reply', descriptionKey: 'step.reply', whyKey: 'why.reply', activeNodes: ['pod2', 'svc', 'ingress', 'lb', 'user'], activeConnectors: ['s-p2', 'i-s', 'l-i', 'u-l'], packets: [pk('e', 'u-l', 'packet.ok', 'response', 'reverse')] },
    { id: 'notready', descriptionKey: 'step.notready', whyKey: 'why.notready', activeNodes: ['svc', 'pod1', 'pod2'], activeConnectors: ['s-p1'], packets: [pk('f', 's-p1', 'packet.toPod')], nodeNotes: { pod2: 'note.notReady', svc: 'note.oneEndpoint' } },
  ],
};
