import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'dev', kind: 'person', x: 90, y: 190, labelKey: 'node.dev', noteKey: 'note.dev' },
      { id: 'pr', kind: 'checklist', x: 330, y: 190, labelKey: 'node.pr', noteKey: 'note.prOpen', hidden: true, stateLabelKeys: { degraded: 'state.changes' } },
      { id: 'ci', kind: 'test', x: 560, y: 60, labelKey: 'node.ci', noteKey: 'note.ciWait', stateLabelKeys: { degraded: 'state.failed' } },
      { id: 'reviewer', kind: 'person', x: 560, y: 320, labelKey: 'node.reviewer', noteKey: 'note.reviewer' },
      { id: 'main', kind: 'database', x: 730, y: 190, labelKey: 'node.main', noteKey: 'note.mainProtected' },
    ],
    connectors: [
      { id: 'dev-pr', from: 'dev', to: 'pr' },
      { id: 'pr-ci', from: 'pr', to: 'ci' },
      { id: 'pr-reviewer', from: 'pr', to: 'reviewer' },
      { id: 'pr-main', from: 'pr', to: 'main' },
    ],
    compact: { width: 360, height: 620, positions: { dev: { x: 180, y: 60 }, pr: { x: 180, y: 220 }, ci: { x: 90, y: 390 }, reviewer: { x: 270, y: 390 }, main: { x: 180, y: 560 } } },
  },
  steps: [
    { id: 'branch', descriptionKey: 'step.branch', whyKey: 'why.branch', activeNodes: ['dev'], nodeNotes: { dev: 'note.branch' } },
    {
      id: 'open', descriptionKey: 'step.open', whyKey: 'why.open', activeNodes: ['dev', 'pr'], activeConnectors: ['dev-pr'],
      nodeVisibility: { pr: true }, packets: [pk('o', 'dev-pr', 'packet.open')],
    },
    {
      id: 'ci', descriptionKey: 'step.ci', whyKey: 'why.ci', activeNodes: ['pr', 'ci'], activeConnectors: ['pr-ci'],
      nodeVisibility: { pr: true }, nodeStates: { ci: 'degraded' }, nodeNotes: { ci: 'note.ciFail' },
      packets: [pk('c1', 'pr-ci', 'packet.run'), pk('c2', 'pr-ci', 'packet.fail', 'error', 'reverse')],
    },
    {
      id: 'review', descriptionKey: 'step.review', whyKey: 'why.review', activeNodes: ['pr', 'reviewer'], activeConnectors: ['pr-reviewer'],
      nodeVisibility: { pr: true }, nodeStates: { ci: 'degraded', pr: 'degraded' }, nodeNotes: { ci: 'note.ciFail', reviewer: 'note.comments' },
      packets: [pk('r1', 'pr-reviewer', 'packet.diff'), pk('r2', 'pr-reviewer', 'packet.comments', 'error', 'reverse')],
    },
    {
      id: 'fix', descriptionKey: 'step.fix', whyKey: 'why.fix', activeNodes: ['dev', 'pr', 'ci'], activeConnectors: ['dev-pr', 'pr-ci'],
      nodeVisibility: { pr: true }, nodeNotes: { ci: 'note.ciPass', dev: 'note.push' },
      packets: [pk('f1', 'dev-pr', 'packet.push'), pk('f2', 'pr-ci', 'packet.pass', 'response', 'reverse')],
    },
    {
      id: 'approve', descriptionKey: 'step.approve', whyKey: 'why.approve', activeNodes: ['pr', 'reviewer'], activeConnectors: ['pr-reviewer'],
      nodeVisibility: { pr: true }, nodeNotes: { ci: 'note.ciPass', reviewer: 'note.approved', pr: 'note.ready' },
      packets: [pk('a', 'pr-reviewer', 'packet.approve', 'response', 'reverse')],
    },
    {
      id: 'merge', descriptionKey: 'step.merge', whyKey: 'why.merge', activeNodes: ['pr', 'main'], activeConnectors: ['pr-main'],
      nodeVisibility: { pr: true }, nodeNotes: { ci: 'note.ciPass', reviewer: 'note.approved', pr: 'note.merged', main: 'note.squashed' },
      packets: [pk('m', 'pr-main', 'packet.squash', 'response')],
    },
  ],
};
