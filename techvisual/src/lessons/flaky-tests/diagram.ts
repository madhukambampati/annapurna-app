import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 340,
    tallNodes: true,
    nodes: [
      { id: 'test', kind: 'test', x: 90, y: 170, labelKey: 'node.test', stateLabelKeys: { healthy: 'state.passing', down: 'state.failing', degraded: 'state.waiting' } },
      { id: 'browser', kind: 'client', x: 300, y: 170, labelKey: 'node.browser' },
      { id: 'api', kind: 'api', x: 520, y: 90, labelKey: 'node.api' },
      { id: 'db', kind: 'database', x: 690, y: 170, labelKey: 'node.db' },
      { id: 'other', kind: 'test', x: 520, y: 280, labelKey: 'node.other', hidden: true },
    ],
    connectors: [
      { id: 't-b', from: 'test', to: 'browser' },
      { id: 'b-a', from: 'browser', to: 'api' },
      { id: 'a-d', from: 'api', to: 'db' },
      { id: 'o-d', from: 'other', to: 'db' },
    ],
    compact: {
      width: 360,
      height: 560,
      positions: { test: { x: 90, y: 70 }, browser: { x: 270, y: 70 }, api: { x: 270, y: 230 }, db: { x: 180, y: 400 }, other: { x: 90, y: 520 } },
    },
  },
  steps: [
    { id: 'click', descriptionKey: 'step.click', whyKey: 'why.click', activeNodes: ['test', 'browser'], activeConnectors: ['t-b'], packets: [pk('c', 't-b', 'packet.click')] },
    { id: 'request', descriptionKey: 'step.request', whyKey: 'why.request', activeNodes: ['browser', 'api', 'db'], activeConnectors: ['b-a', 'a-d'], packets: [pk('r', 'b-a', 'packet.post'), pk('w', 'a-d', 'packet.write')], nodeNotes: { api: 'note.fast' } },
    { id: 'pass', descriptionKey: 'step.pass', whyKey: 'why.pass', activeNodes: ['test', 'browser'], activeConnectors: ['t-b'], packets: [pk('p', 't-b', 'packet.toast', 'response', 'reverse')], nodeStates: { test: 'healthy' } },
    { id: 'slow', descriptionKey: 'step.slow', whyKey: 'why.slow', activeNodes: ['api'], nodeStates: { api: 'degraded' }, nodeNotes: { api: 'note.slow' } },
    { id: 'sleepFail', descriptionKey: 'step.sleepFail', whyKey: 'why.sleepFail', activeNodes: ['test', 'browser'], nodeStates: { test: 'down' }, nodeNotes: { test: 'note.sleep' } },
    { id: 'autoWait', descriptionKey: 'step.autoWait', whyKey: 'why.autoWait', activeNodes: ['test', 'browser', 'api'], activeConnectors: ['t-b', 'b-a'], packets: [pk('aw', 't-b', 'packet.poll')], nodeStates: { test: 'degraded' }, nodeNotes: { test: 'note.autoWait' } },
    { id: 'autoPass', descriptionKey: 'step.autoPass', whyKey: 'why.autoPass', activeNodes: ['test'], packets: [pk('ap', 't-b', 'packet.toast', 'response', 'reverse')], nodeStates: { test: 'healthy', api: 'healthy' }, nodeNotes: { api: null } },
    { id: 'shared', descriptionKey: 'step.shared', whyKey: 'why.shared', activeNodes: ['other', 'db'], activeConnectors: ['o-d'], packets: [pk('o', 'o-d', 'packet.delete', 'error')], nodeVisibility: { other: true }, nodeNotes: { db: 'note.sharedUser' } },
    { id: 'dataFail', descriptionKey: 'step.dataFail', whyKey: 'why.dataFail', activeNodes: ['test', 'db'], nodeStates: { test: 'down' }, nodeNotes: { test: 'note.notFound' } },
    { id: 'isolate', descriptionKey: 'step.isolate', whyKey: 'why.isolate', activeNodes: ['test', 'other', 'db'], nodeStates: { test: 'healthy' }, nodeNotes: { db: 'note.ownUsers', test: null } },
  ],
};
