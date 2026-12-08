import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'work', kind: 'file', x: 120, y: 80, labelKey: 'node.work', noteKey: 'note.clean' },
      { id: 'stage', kind: 'checklist', x: 390, y: 80, labelKey: 'node.stage', noteKey: 'note.empty' },
      { id: 'repo', kind: 'database', x: 660, y: 80, labelKey: 'node.repo', noteKey: 'note.headC2' },
      { id: 'c1', kind: 'object', x: 300, y: 300, labelKey: 'node.c1', noteKey: 'note.c1' },
      { id: 'c2', kind: 'object', x: 480, y: 300, labelKey: 'node.c2', noteKey: 'note.c2' },
      { id: 'c3', kind: 'object', x: 660, y: 300, labelKey: 'node.c3', noteKey: 'note.c3', hidden: true, stateLabelKeys: { degraded: 'state.replaced' } },
    ],
    connectors: [
      { id: 'work-stage', from: 'work', to: 'stage' },
      { id: 'stage-repo', from: 'stage', to: 'repo' },
      { id: 'repo-c2', from: 'repo', to: 'c2', directed: true },
      { id: 'repo-c3', from: 'repo', to: 'c3', directed: true },
      { id: 'c3-c2', from: 'c3', to: 'c2', directed: true },
      { id: 'c2-c1', from: 'c2', to: 'c1', directed: true },
    ],
    compact: {
      width: 360,
      height: 600,
      positions: { work: { x: 90, y: 70 }, stage: { x: 270, y: 70 }, repo: { x: 270, y: 220 }, c3: { x: 270, y: 370 }, c2: { x: 90, y: 370 }, c1: { x: 90, y: 530 } },
    },
  },
  steps: [
    {
      id: 'history', descriptionKey: 'step.history', whyKey: 'why.history', activeNodes: ['repo', 'c2', 'c1'], activeConnectors: ['repo-c2', 'c2-c1'],
      packets: [pk('h', 'c2-c1', 'packet.parent')],
    },
    { id: 'edit', descriptionKey: 'step.edit', whyKey: 'why.edit', activeNodes: ['work'], nodeStates: { work: 'degraded' }, nodeNotes: { work: 'note.modified' } },
    {
      id: 'add', descriptionKey: 'step.add', whyKey: 'why.add', activeNodes: ['work', 'stage'], activeConnectors: ['work-stage'],
      packets: [pk('a', 'work-stage', 'packet.add')], nodeNotes: { work: 'note.readmeLeft', stage: 'note.staged' },
    },
    {
      id: 'commit', descriptionKey: 'step.commit', whyKey: 'why.commit', activeNodes: ['stage', 'repo', 'c3'], activeConnectors: ['stage-repo', 'repo-c3', 'c3-c2'],
      nodeVisibility: { c3: true }, packets: [pk('c', 'stage-repo', 'packet.commit'), pk('c2', 'repo-c3', 'packet.new')],
      nodeNotes: { stage: 'note.empty', repo: 'note.headC3' },
    },
    {
      id: 'parent', descriptionKey: 'step.parent', whyKey: 'why.parent', activeNodes: ['c3', 'c2', 'c1'], activeConnectors: ['c3-c2', 'c2-c1'],
      packets: [pk('p1', 'c3-c2', 'packet.parent'), pk('p2', 'c2-c1', 'packet.parent')],
    },
    {
      id: 'log', descriptionKey: 'step.log', whyKey: 'why.log', activeNodes: ['repo', 'c3', 'c2', 'c1'], activeConnectors: ['repo-c3', 'c3-c2', 'c2-c1'],
      packets: [pk('l1', 'repo-c3', 'packet.log'), pk('l2', 'c3-c2', 'packet.log'), pk('l3', 'c2-c1', 'packet.log')],
    },
    {
      id: 'amend', descriptionKey: 'step.amend', whyKey: 'why.amend', activeNodes: ['repo', 'c3'], activeConnectors: ['repo-c3'],
      nodeStates: { c3: 'degraded' }, nodeNotes: { c3: 'note.amended', repo: 'note.headNew' }, packets: [pk('m', 'repo-c3', 'packet.amend', 'error')],
    },
  ],
};
