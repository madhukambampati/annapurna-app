import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 340,
    tallNodes: true,
    nodes: [
      { id: 'users', kind: 'client', x: 80, y: 170, labelKey: 'node.users' },
      { id: 'router', kind: 'loadBalancer', x: 280, y: 170, labelKey: 'node.router', noteKey: 'note.w0' },
      { id: 'stable', kind: 'server', x: 500, y: 60, labelKey: 'node.stable' },
      { id: 'canary', kind: 'server', x: 500, y: 280, labelKey: 'node.canary', hidden: true },
      { id: 'metrics', kind: 'database', x: 690, y: 170, labelKey: 'node.metrics' },
      { id: 'ctrl', kind: 'tool', x: 500, y: 170, labelKey: 'node.ctrl' },
    ],
    connectors: [
      { id: 'u-r', from: 'users', to: 'router' },
      { id: 'r-s', from: 'router', to: 'stable' },
      { id: 'r-c', from: 'router', to: 'canary' },
      { id: 's-m', from: 'stable', to: 'metrics' },
      { id: 'c-m', from: 'canary', to: 'metrics' },
      { id: 'ctrl-r', from: 'ctrl', to: 'router' },
      { id: 'm-ctrl', from: 'metrics', to: 'ctrl' },
    ],
    compact: {
      width: 360,
      height: 640,
      positions: { users: { x: 180, y: 60 }, router: { x: 180, y: 190 }, stable: { x: 80, y: 330 }, canary: { x: 280, y: 330 }, metrics: { x: 80, y: 460 }, ctrl: { x: 180, y: 580 } },
    },
  },
  steps: [
    { id: 'stable', descriptionKey: 'step.stable', whyKey: 'why.stable', activeNodes: ['users', 'router', 'stable'], activeConnectors: ['u-r', 'r-s'], packets: [pk('a', 'u-r', 'packet.req'), pk('b', 'r-s', 'packet.req')] },
    { id: 'deploy', descriptionKey: 'step.deploy', whyKey: 'why.deploy', activeNodes: ['canary', 'ctrl'], nodeVisibility: { canary: true }, nodeNotes: { canary: 'note.v2' } },
    { id: 'shift5', descriptionKey: 'step.shift5', whyKey: 'why.shift5', activeNodes: ['ctrl', 'router', 'canary'], activeConnectors: ['ctrl-r', 'r-c', 'r-s'], packets: [pk('c', 'ctrl-r', 'packet.weight5'), pk('d', 'r-c', 'packet.req'), pk('e', 'r-s', 'packet.req')], nodeNotes: { router: 'note.w5' } },
    { id: 'analyse', descriptionKey: 'step.analyse', whyKey: 'why.analyse', activeNodes: ['metrics', 'ctrl'], activeConnectors: ['s-m', 'c-m', 'm-ctrl'], packets: [pk('f', 'c-m', 'packet.metrics'), pk('g', 's-m', 'packet.metrics'), pk('h', 'm-ctrl', 'packet.pass', 'response')], nodeNotes: { ctrl: 'note.pass' } },
    { id: 'shift50', descriptionKey: 'step.shift50', whyKey: 'why.shift50', activeNodes: ['ctrl', 'router'], activeConnectors: ['ctrl-r', 'r-c', 'r-s'], packets: [pk('i', 'ctrl-r', 'packet.weight50')], nodeNotes: { router: 'note.w50' } },
    { id: 'promote', descriptionKey: 'step.promote', whyKey: 'why.promote', activeNodes: ['router', 'canary'], activeConnectors: ['r-c'], nodeNotes: { router: 'note.w100', stable: 'note.idle', ctrl: null } },
    { id: 'next', descriptionKey: 'step.next', whyKey: 'why.next', activeNodes: ['canary', 'ctrl'], nodeNotes: { canary: 'note.v3', router: 'note.w5', stable: null } },
    { id: 'bad', descriptionKey: 'step.bad', whyKey: 'why.bad', activeNodes: ['canary', 'metrics', 'ctrl'], activeConnectors: ['c-m', 'm-ctrl'], packets: [pk('j', 'c-m', 'packet.errors', 'error'), pk('k', 'm-ctrl', 'packet.fail', 'error')], nodeStates: { canary: 'degraded' }, nodeNotes: { ctrl: 'note.fail' } },
    { id: 'abort', descriptionKey: 'step.abort', whyKey: 'why.abort', activeNodes: ['ctrl', 'router', 'stable'], activeConnectors: ['ctrl-r', 'r-s'], packets: [pk('l', 'ctrl-r', 'packet.weight0')], nodeNotes: { router: 'note.w0', canary: 'note.aborted' }, nodeStates: { canary: 'down' } },
  ],
};
