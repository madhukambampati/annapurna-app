import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 360,
    tallNodes: true,
    nodes: [
      { id: 'root', kind: 'slot', x: 90, y: 180, labelKey: 'node.root', noteKey: 'note.root' },
      { id: 'etc', kind: 'slot', x: 300, y: 60, labelKey: 'node.etc', noteKey: 'note.etc', hidden: true },
      { id: 'home', kind: 'slot', x: 300, y: 180, labelKey: 'node.home', noteKey: 'note.home', hidden: true },
      { id: 'var', kind: 'slot', x: 300, y: 300, labelKey: 'node.var', noteKey: 'note.var', hidden: true },
      { id: 'asha', kind: 'slot', x: 520, y: 180, labelKey: 'node.asha', noteKey: 'note.asha', hidden: true },
      { id: 'log', kind: 'slot', x: 520, y: 300, labelKey: 'node.log', noteKey: 'note.log', hidden: true },
      { id: 'notes', kind: 'file', x: 700, y: 180, labelKey: 'node.notes', noteKey: 'note.notes', hidden: true },
    ],
    connectors: [
      { id: 'root-etc', from: 'root', to: 'etc' },
      { id: 'root-home', from: 'root', to: 'home' },
      { id: 'root-var', from: 'root', to: 'var' },
      { id: 'home-asha', from: 'home', to: 'asha' },
      { id: 'asha-notes', from: 'asha', to: 'notes' },
      { id: 'var-log', from: 'var', to: 'log' },
    ],
    compact: {
      width: 360,
      height: 600,
      positions: { root: { x: 90, y: 70 }, etc: { x: 270, y: 70 }, home: { x: 90, y: 220 }, var: { x: 270, y: 220 }, asha: { x: 90, y: 370 }, log: { x: 270, y: 370 }, notes: { x: 90, y: 530 } },
    },
  },
  steps: [
    { id: 'root', descriptionKey: 'step.root', whyKey: 'why.root', activeNodes: ['root'] },
    {
      id: 'tree', descriptionKey: 'step.tree', whyKey: 'why.tree', activeNodes: ['root', 'etc', 'home', 'var'], activeConnectors: ['root-etc', 'root-home', 'root-var'],
      nodeVisibility: { etc: true, home: true, var: true },
    },
    {
      id: 'home', descriptionKey: 'step.home', whyKey: 'why.home', activeNodes: ['home', 'asha'], activeConnectors: ['home-asha'], nodeVisibility: { asha: true },
      packets: [pk('h', 'home-asha', 'packet.tilde')],
    },
    {
      id: 'absolute', descriptionKey: 'step.absolute', whyKey: 'why.absolute', activeNodes: ['root', 'home', 'asha', 'notes'], activeConnectors: ['root-home', 'home-asha', 'asha-notes'],
      nodeVisibility: { notes: true }, packets: [pk('a1', 'root-home', 'packet.home'), pk('a2', 'home-asha', 'packet.asha'), pk('a3', 'asha-notes', 'packet.notes')],
    },
    { id: 'cwd', descriptionKey: 'step.cwd', whyKey: 'why.cwd', activeNodes: ['asha'], nodeNotes: { asha: 'note.here' } },
    { id: 'relative', descriptionKey: 'step.relative', whyKey: 'why.relative', activeNodes: ['asha', 'notes'], activeConnectors: ['asha-notes'], packets: [pk('r', 'asha-notes', 'packet.cat')] },
    {
      id: 'dotdot', descriptionKey: 'step.dotdot', whyKey: 'why.dotdot', activeNodes: ['asha', 'home', 'root', 'var', 'log'], activeConnectors: ['home-asha', 'root-home', 'root-var', 'var-log'],
      nodeVisibility: { log: true }, nodeNotes: { asha: 'note.asha', log: 'note.hereNow' },
      packets: [pk('d1', 'home-asha', 'packet.up', 'request', 'reverse'), pk('d2', 'root-home', 'packet.up', 'request', 'reverse'), pk('d3', 'root-var', 'packet.var'), pk('d4', 'var-log', 'packet.log')],
    },
    {
      id: 'missing', descriptionKey: 'step.missing', whyKey: 'why.missing', activeNodes: ['log'], nodeStates: { log: 'degraded' }, nodeNotes: { log: 'note.missing' },
    },
    { id: 'layout', descriptionKey: 'step.layout', whyKey: 'why.layout', activeNodes: ['etc', 'home', 'log'], nodeStates: { log: 'healthy' }, nodeNotes: { log: 'note.log' } },
  ],
};
