import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request'): Packet => ({ id, connectorId, direction: 'forward', tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 360,
    tallNodes: true,
    nodes: [
      { id: 'code', kind: 'file', x: 90, y: 180, labelKey: 'node.code', noteKey: 'note.line1' },
      { id: 'names', kind: 'slot', x: 300, y: 180, labelKey: 'node.names', noteKey: 'note.empty' },
      { id: 'num', kind: 'object', x: 520, y: 70, labelKey: 'node.num', noteKey: 'note.n42', hidden: true },
      { id: 'list', kind: 'object', x: 520, y: 290, labelKey: 'node.list', noteKey: 'note.l12', hidden: true },
      { id: 'copy', kind: 'object', x: 700, y: 180, labelKey: 'node.copy', noteKey: 'note.l123', hidden: true },
    ],
    connectors: [
      { id: 'code-names', from: 'code', to: 'names' },
      { id: 'names-num', from: 'names', to: 'num' },
      { id: 'names-list', from: 'names', to: 'list' },
      { id: 'names-copy', from: 'names', to: 'copy' },
    ],
    compact: {
      width: 360,
      height: 620,
      positions: { code: { x: 180, y: 70 }, names: { x: 180, y: 220 }, num: { x: 90, y: 400 }, list: { x: 270, y: 400 }, copy: { x: 180, y: 560 } },
    },
  },
  steps: [
    { id: 'assign', descriptionKey: 'step.assign', whyKey: 'why.assign', activeNodes: ['code', 'names', 'num'], activeConnectors: ['code-names', 'names-num'], nodeVisibility: { num: true }, packets: [pk('a', 'code-names', 'packet.age'), pk('r', 'names-num', 'packet.ref')], nodeNotes: { names: 'note.age' } },
    { id: 'share', descriptionKey: 'step.share', whyKey: 'why.share', activeNodes: ['code', 'names', 'num'], activeConnectors: ['code-names', 'names-num'], packets: [pk('c', 'code-names', 'packet.count'), pk('r2', 'names-num', 'packet.ref')], nodeNotes: { code: 'note.line2', names: 'note.ageCount' } },
    { id: 'rebind', descriptionKey: 'step.rebind', whyKey: 'why.rebind', activeNodes: ['code', 'names', 'num'], activeConnectors: ['code-names'], packets: [pk('p', 'code-names', 'packet.plus')], nodeNotes: { code: 'note.line3', num: 'note.n42n43' } },
    { id: 'list', descriptionKey: 'step.list', whyKey: 'why.list', activeNodes: ['code', 'names', 'list'], activeConnectors: ['code-names', 'names-list'], nodeVisibility: { list: true }, packets: [pk('l', 'code-names', 'packet.a'), pk('r3', 'names-list', 'packet.ref')], nodeNotes: { code: 'note.line4', names: 'note.a' } },
    { id: 'alias', descriptionKey: 'step.alias', whyKey: 'why.alias', activeNodes: ['code', 'names', 'list'], activeConnectors: ['code-names', 'names-list'], packets: [pk('b', 'code-names', 'packet.b'), pk('r4', 'names-list', 'packet.ref')], nodeNotes: { code: 'note.line5', names: 'note.ab' } },
    { id: 'mutate', descriptionKey: 'step.mutate', whyKey: 'why.mutate', activeNodes: ['names', 'list'], activeConnectors: ['names-list'], packets: [pk('m', 'names-list', 'packet.append', 'error')], nodeStates: { list: 'degraded' }, nodeNotes: { code: 'note.line6', list: 'note.l123', names: 'note.aSees' } },
    { id: 'copy', descriptionKey: 'step.copy', whyKey: 'why.copy', activeNodes: ['code', 'names', 'copy'], activeConnectors: ['code-names', 'names-copy'], nodeVisibility: { copy: true }, packets: [pk('k', 'code-names', 'packet.c'), pk('r5', 'names-copy', 'packet.copy')], nodeStates: { list: 'healthy' }, nodeNotes: { code: 'note.line7', names: 'note.abc' } },
  ],
};
