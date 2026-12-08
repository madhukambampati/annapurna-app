import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'dataset', kind: 'file', x: 90, y: 200, labelKey: 'node.dataset', noteKey: 'note.dataset' },
      { id: 'app', kind: 'api', x: 260, y: 200, labelKey: 'node.app', noteKey: 'note.app' },
      { id: 'checks', kind: 'test', x: 450, y: 200, labelKey: 'node.checks', noteKey: 'note.checks' },
      { id: 'judge', kind: 'function', x: 660, y: 80, labelKey: 'node.judge', noteKey: 'note.judge' },
      { id: 'ci', kind: 'checklist', x: 660, y: 320, labelKey: 'node.ci', noteKey: 'note.ci', stateLabelKeys: { down: 'state.failed' } },
    ],
    connectors: [
      { id: 'dataset-app', from: 'dataset', to: 'app' },
      { id: 'app-checks', from: 'app', to: 'checks' },
      { id: 'checks-judge', from: 'checks', to: 'judge' },
      { id: 'checks-ci', from: 'checks', to: 'ci' },
    ],
    compact: { width: 360, height: 540, positions: { dataset: { x: 90, y: 60 }, app: { x: 90, y: 220 }, checks: { x: 90, y: 380 }, judge: { x: 270, y: 300 }, ci: { x: 270, y: 470 } } },
  },
  steps: [
    { id: 'golden', descriptionKey: 'step.golden', whyKey: 'why.golden', activeNodes: ['dataset'], nodeNotes: { dataset: 'note.cases' } },
    { id: 'run', descriptionKey: 'step.run', whyKey: 'why.run', activeNodes: ['dataset', 'app'], activeConnectors: ['dataset-app'], nodeNotes: { app: 'note.records' }, packets: [pk('q', 'dataset-app', 'packet.questions')] },
    { id: 'deterministic', descriptionKey: 'step.deterministic', whyKey: 'why.deterministic', activeNodes: ['app', 'checks'], activeConnectors: ['app-checks'], nodeNotes: { checks: 'note.recall71' }, packets: [pk('o', 'app-checks', 'packet.outputs')] },
    { id: 'judge', descriptionKey: 'step.judge', whyKey: 'why.judge', activeNodes: ['checks', 'judge'], activeConnectors: ['checks-judge'], nodeNotes: { judge: 'note.scores' }, packets: [pk('j', 'checks-judge', 'packet.sample'), pk('s', 'checks-judge', 'packet.score', 'response', 'reverse')] },
    {
      id: 'gate', descriptionKey: 'step.gate', whyKey: 'why.gate', activeNodes: ['checks', 'ci'], activeConnectors: ['checks-ci'],
      nodeStates: { ci: 'down' }, nodeNotes: { checks: 'note.recall71', ci: 'note.blocked' }, packets: [pk('g', 'checks-ci', 'packet.belowBaseline', 'error')],
    },
    {
      id: 'fixed', descriptionKey: 'step.fixed', whyKey: 'why.fixed', activeNodes: ['dataset', 'app', 'checks', 'ci'], activeConnectors: ['dataset-app', 'app-checks', 'checks-ci'],
      nodeNotes: { checks: 'note.recall93', ci: 'note.passed' }, packets: [pk('p', 'checks-ci', 'packet.pass', 'response')],
    },
  ],
};
