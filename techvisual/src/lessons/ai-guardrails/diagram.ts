import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 360,
    tallNodes: true,
    nodes: [
      { id: 'user', kind: 'client', x: 80, y: 90, labelKey: 'node.user' },
      { id: 'inGuard', kind: 'test', x: 270, y: 90, labelKey: 'node.inGuard' },
      { id: 'agent', kind: 'model', x: 470, y: 90, labelKey: 'node.agent' },
      { id: 'tools', kind: 'tool', x: 470, y: 270, labelKey: 'node.tools', noteKey: 'note.scoped' },
      { id: 'web', kind: 'file', x: 680, y: 270, labelKey: 'node.web' },
      { id: 'human', kind: 'client', x: 270, y: 270, labelKey: 'node.human' },
      { id: 'outGuard', kind: 'test', x: 680, y: 90, labelKey: 'node.outGuard' },
    ],
    connectors: [
      { id: 'u-in', from: 'user', to: 'inGuard' },
      { id: 'in-a', from: 'inGuard', to: 'agent' },
      { id: 'a-t', from: 'agent', to: 'tools' },
      { id: 't-w', from: 'tools', to: 'web' },
      { id: 't-h', from: 'tools', to: 'human' },
      { id: 'a-out', from: 'agent', to: 'outGuard' },
    ],
    compact: {
      width: 360,
      height: 600,
      positions: { user: { x: 90, y: 60 }, inGuard: { x: 270, y: 60 }, agent: { x: 180, y: 210 }, outGuard: { x: 300, y: 340 }, tools: { x: 90, y: 360 }, web: { x: 90, y: 520 }, human: { x: 270, y: 520 } },
    },
  },
  steps: [
    { id: 'ask', descriptionKey: 'step.ask', whyKey: 'why.ask', activeNodes: ['user', 'inGuard'], activeConnectors: ['u-in'], packets: [pk('a', 'u-in', 'packet.question')] },
    { id: 'screen', descriptionKey: 'step.screen', whyKey: 'why.screen', activeNodes: ['inGuard', 'agent'], activeConnectors: ['in-a'], packets: [pk('b', 'in-a', 'packet.clean')], nodeNotes: { inGuard: 'note.passed' } },
    { id: 'tool', descriptionKey: 'step.tool', whyKey: 'why.tool', activeNodes: ['agent', 'tools', 'web'], activeConnectors: ['a-t', 't-w'], packets: [pk('c', 'a-t', 'packet.fetch'), pk('d', 't-w', 'packet.fetch')] },
    { id: 'poison', descriptionKey: 'step.poison', whyKey: 'why.poison', activeNodes: ['web', 'tools', 'agent'], activeConnectors: ['t-w', 'a-t'], packets: [pk('e', 't-w', 'packet.hidden', 'error', 'reverse'), pk('f', 'a-t', 'packet.hidden', 'error', 'reverse')], nodeStates: { web: 'degraded' }, nodeNotes: { web: 'note.injection' } },
    { id: 'attempt', descriptionKey: 'step.attempt', whyKey: 'why.attempt', activeNodes: ['agent', 'tools'], activeConnectors: ['a-t'], packets: [pk('g', 'a-t', 'packet.email')], nodeStates: { agent: 'degraded' }, nodeNotes: { agent: 'note.hijacked' } },
    { id: 'scope', descriptionKey: 'step.scope', whyKey: 'why.scope', activeNodes: ['tools'], nodeNotes: { tools: 'note.denied' } },
    { id: 'approval', descriptionKey: 'step.approval', whyKey: 'why.approval', activeNodes: ['tools', 'human'], activeConnectors: ['t-h'], packets: [pk('h', 't-h', 'packet.approve')], nodeNotes: { human: 'note.rejected' } },
    { id: 'output', descriptionKey: 'step.output', whyKey: 'why.output', activeNodes: ['agent', 'outGuard'], activeConnectors: ['a-out'], packets: [pk('i', 'a-out', 'packet.answer', 'response')], nodeNotes: { outGuard: 'note.redacted' }, nodeStates: { agent: 'healthy', web: 'healthy' } },
    { id: 'log', descriptionKey: 'step.log', whyKey: 'why.log', activeNodes: ['outGuard', 'user'], nodeNotes: { inGuard: 'note.logged' } },
  ],
};
