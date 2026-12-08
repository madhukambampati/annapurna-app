import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 300,
    tallNodes: true,
    nodes: [
      { id: 'tester', kind: 'person', x: 100, y: 210, labelKey: 'node.tester', noteKey: 'note.tester' },
      { id: 'tracker', kind: 'checklist', x: 380, y: 210, labelKey: 'node.tracker', noteKey: 'note.new', stateLabelKeys: { degraded: 'state.reopened' } },
      { id: 'lead', kind: 'person', x: 380, y: 60, labelKey: 'node.lead', noteKey: 'note.lead' },
      { id: 'dev', kind: 'person', x: 660, y: 210, labelKey: 'node.dev', noteKey: 'note.dev' },
    ],
    connectors: [
      { id: 'tester-tracker', from: 'tester', to: 'tracker' },
      { id: 'lead-tracker', from: 'lead', to: 'tracker' },
      { id: 'tracker-dev', from: 'tracker', to: 'dev' },
    ],
    compact: { width: 360, height: 520, positions: { tester: { x: 90, y: 70 }, lead: { x: 270, y: 70 }, tracker: { x: 180, y: 270 }, dev: { x: 180, y: 450 } } },
  },
  steps: [
    { id: 'new', descriptionKey: 'step.new', whyKey: 'why.new', activeNodes: ['tester', 'tracker'], activeConnectors: ['tester-tracker'], packets: [pk('r', 'tester-tracker', 'packet.report')] },
    { id: 'triage', descriptionKey: 'step.triage', whyKey: 'why.triage', activeNodes: ['lead', 'tracker'], activeConnectors: ['lead-tracker'], nodeNotes: { tracker: 'note.triaged' }, packets: [pk('t', 'lead-tracker', 'packet.sevPri')] },
    { id: 'fix', descriptionKey: 'step.fix', whyKey: 'why.fix', activeNodes: ['tracker', 'dev'], activeConnectors: ['tracker-dev'], nodeNotes: { tracker: 'note.inProgress', dev: 'note.fixing' }, packets: [pk('a', 'tracker-dev', 'packet.assigned')] },
    { id: 'ready', descriptionKey: 'step.ready', whyKey: 'why.ready', activeNodes: ['dev', 'tracker'], activeConnectors: ['tracker-dev'], nodeNotes: { tracker: 'note.readyTest', dev: 'note.build' }, packets: [pk('f', 'tracker-dev', 'packet.fixed', 'response', 'reverse')] },
    {
      id: 'reopen', descriptionKey: 'step.reopen', whyKey: 'why.reopen', activeNodes: ['tester', 'tracker', 'dev'], activeConnectors: ['tester-tracker', 'tracker-dev'],
      nodeStates: { tracker: 'degraded' }, nodeNotes: { tracker: 'note.reopened', tester: 'note.stillFails' }, packets: [pk('x', 'tester-tracker', 'packet.retestFail', 'error'), pk('y', 'tracker-dev', 'packet.back', 'error')],
    },
    {
      id: 'closed', descriptionKey: 'step.closed', whyKey: 'why.closed', activeNodes: ['tester', 'tracker'], activeConnectors: ['tester-tracker'],
      nodeNotes: { tracker: 'note.closed', tester: 'note.regression' }, packets: [pk('v', 'tester-tracker', 'packet.verified', 'response')],
    },
  ],
};
