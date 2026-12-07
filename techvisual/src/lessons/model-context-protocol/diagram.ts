import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 340,
    tallNodes: true,
    nodes: [
      { id: 'user', kind: 'client', x: 70, y: 260, labelKey: 'node.user' },
      { id: 'host', kind: 'client', x: 240, y: 170, labelKey: 'node.host', noteKey: 'note.mcpClient' },
      { id: 'llm', kind: 'model', x: 240, y: 50, labelKey: 'node.llm' },
      { id: 'server', kind: 'server', x: 500, y: 170, labelKey: 'node.server', noteKey: 'note.tools' },
      { id: 'api', kind: 'api', x: 720, y: 170, labelKey: 'node.api' },
    ],
    connectors: [
      { id: 'u-h', from: 'user', to: 'host' },
      { id: 'h-l', from: 'host', to: 'llm' },
      { id: 'h-s', from: 'host', to: 'server' },
      { id: 's-a', from: 'server', to: 'api' },
    ],
    compact: {
      width: 360,
      height: 560,
      positions: { llm: { x: 270, y: 60 }, user: { x: 90, y: 60 }, host: { x: 180, y: 210 }, server: { x: 180, y: 360 }, api: { x: 180, y: 500 } },
    },
  },
  steps: [
    { id: 'init', descriptionKey: 'step.init', whyKey: 'why.init', activeNodes: ['host', 'server'], activeConnectors: ['h-s'], packets: [pk('a', 'h-s', 'packet.initialize'), pk('b', 'h-s', 'packet.capabilities', 'response', 'reverse')] },
    { id: 'list', descriptionKey: 'step.list', whyKey: 'why.list', activeNodes: ['host', 'server'], activeConnectors: ['h-s'], packets: [pk('c', 'h-s', 'packet.toolsList'), pk('d', 'h-s', 'packet.threeTools', 'response', 'reverse')] },
    { id: 'ask', descriptionKey: 'step.ask', whyKey: 'why.ask', activeNodes: ['user', 'host', 'llm'], activeConnectors: ['u-h', 'h-l'], packets: [pk('e', 'u-h', 'packet.question'), pk('f', 'h-l', 'packet.questionTools')] },
    { id: 'choose', descriptionKey: 'step.choose', whyKey: 'why.choose', activeNodes: ['llm', 'host'], activeConnectors: ['h-l'], packets: [pk('g', 'h-l', 'packet.toolUse', 'response', 'reverse')] },
    { id: 'approve', descriptionKey: 'step.approve', whyKey: 'why.approve', activeNodes: ['host', 'user'], activeConnectors: ['u-h'], nodeNotes: { user: 'note.allow' } },
    { id: 'call', descriptionKey: 'step.call', whyKey: 'why.call', activeNodes: ['host', 'server', 'api'], activeConnectors: ['h-s', 's-a'], packets: [pk('h', 'h-s', 'packet.toolsCall'), pk('i', 's-a', 'packet.apiGet')], nodeNotes: { server: 'note.userToken' } },
    { id: 'result', descriptionKey: 'step.result', whyKey: 'why.result', activeNodes: ['api', 'server', 'host', 'llm'], activeConnectors: ['s-a', 'h-s', 'h-l'], packets: [pk('j', 'h-s', 'packet.result', 'response', 'reverse'), pk('k', 'h-l', 'packet.result')] },
    { id: 'answer', descriptionKey: 'step.answer', whyKey: 'why.answer', activeNodes: ['llm', 'host', 'user'], activeConnectors: ['h-l', 'u-h'], packets: [pk('l', 'u-h', 'packet.answer', 'response', 'reverse')] },
  ],
};
