import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'base', kind: 'object', x: 390, y: 60, labelKey: 'node.base', noteKey: 'note.base' },
      { id: 'ours', kind: 'object', x: 140, y: 190, labelKey: 'node.ours', noteKey: 'note.ours' },
      { id: 'theirs', kind: 'object', x: 640, y: 190, labelKey: 'node.theirs', noteKey: 'note.theirs' },
      { id: 'file', kind: 'file', x: 390, y: 320, labelKey: 'node.file', noteKey: 'note.clean', stateLabelKeys: { degraded: 'state.conflicted' } },
      { id: 'you', kind: 'person', x: 120, y: 330, labelKey: 'node.you', noteKey: 'note.you' },
    ],
    connectors: [
      { id: 'base-ours', from: 'base', to: 'ours' },
      { id: 'base-theirs', from: 'base', to: 'theirs' },
      { id: 'ours-file', from: 'ours', to: 'file' },
      { id: 'theirs-file', from: 'theirs', to: 'file' },
      { id: 'you-file', from: 'you', to: 'file' },
    ],
    compact: { width: 360, height: 620, positions: { base: { x: 180, y: 60 }, ours: { x: 90, y: 210 }, theirs: { x: 270, y: 210 }, file: { x: 180, y: 390 }, you: { x: 180, y: 550 } } },
  },
  steps: [
    {
      id: 'three', descriptionKey: 'step.three', whyKey: 'why.three', activeNodes: ['base', 'ours', 'theirs'], activeConnectors: ['base-ours', 'base-theirs'],
      packets: [pk('a', 'base-ours', 'packet.change10'), pk('b', 'base-theirs', 'packet.change30')],
    },
    {
      id: 'compare', descriptionKey: 'step.compare', whyKey: 'why.compare', activeNodes: ['base', 'ours', 'theirs', 'file'], activeConnectors: ['ours-file', 'theirs-file'],
      nodeStates: { file: 'degraded' }, nodeNotes: { file: 'note.markers' },
      packets: [pk('c1', 'ours-file', 'packet.hunk', 'error'), pk('c2', 'theirs-file', 'packet.hunk', 'error')],
    },
    { id: 'status', descriptionKey: 'step.status', whyKey: 'why.status', activeNodes: ['file', 'you'], nodeStates: { file: 'degraded' }, nodeNotes: { file: 'note.both', you: 'note.gitStatus' } },
    {
      id: 'read', descriptionKey: 'step.read', whyKey: 'why.read', activeNodes: ['you', 'file', 'ours', 'theirs'], activeConnectors: ['you-file'],
      nodeStates: { file: 'degraded' }, nodeNotes: { file: 'note.markers', you: 'note.log' }, packets: [pk('r', 'you-file', 'packet.read')],
    },
    {
      id: 'edit', descriptionKey: 'step.edit', whyKey: 'why.edit', activeNodes: ['you', 'file'], activeConnectors: ['you-file'],
      nodeNotes: { file: 'note.combined', you: 'note.edit' }, packets: [pk('e', 'you-file', 'packet.combine')],
    },
    {
      id: 'finish', descriptionKey: 'step.finish', whyKey: 'why.finish', activeNodes: ['you', 'file'], activeConnectors: ['you-file'],
      nodeNotes: { file: 'note.combined', you: 'note.finish' }, packets: [pk('f', 'you-file', 'packet.addCommit', 'response')],
    },
    { id: 'semantic', descriptionKey: 'step.semantic', whyKey: 'why.semantic', activeNodes: ['ours', 'theirs', 'file'], activeConnectors: ['ours-file', 'theirs-file'], nodeNotes: { ours: 'note.rename', theirs: 'note.call', file: 'note.cleanBroken' } },
  ],
};
