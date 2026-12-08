import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'taskA', kind: 'function', x: 100, y: 80, labelKey: 'node.taskA', noteKey: 'note.task', stateLabelKeys: { degraded: 'state.waiting' } },
      { id: 'taskB', kind: 'function', x: 100, y: 300, labelKey: 'node.taskB', noteKey: 'note.task', stateLabelKeys: { degraded: 'state.waiting' } },
      { id: 'loop', kind: 'server', x: 380, y: 190, labelKey: 'node.loop', noteKey: 'note.loop', stateLabelKeys: { down: 'state.blocked' } },
      { id: 'api', kind: 'api', x: 660, y: 190, labelKey: 'node.api', noteKey: 'note.api' },
    ],
    connectors: [
      { id: 'taskA-loop', from: 'taskA', to: 'loop' },
      { id: 'taskB-loop', from: 'taskB', to: 'loop' },
      { id: 'loop-api', from: 'loop', to: 'api' },
    ],
    compact: { width: 360, height: 520, positions: { taskA: { x: 90, y: 60 }, taskB: { x: 270, y: 60 }, loop: { x: 180, y: 250 }, api: { x: 180, y: 440 } } },
  },
  steps: [
    { id: 'startA', descriptionKey: 'step.startA', whyKey: 'why.startA', activeNodes: ['taskA', 'loop'], activeConnectors: ['taskA-loop'], nodeNotes: { taskA: 'note.running', loop: 'note.runsA' } },
    {
      id: 'awaitA', descriptionKey: 'step.awaitA', whyKey: 'why.awaitA', activeNodes: ['taskA', 'loop', 'api'], activeConnectors: ['taskA-loop', 'loop-api'],
      nodeStates: { taskA: 'degraded' }, nodeNotes: { taskA: 'note.awaitGet' }, packets: [pk('a', 'loop-api', 'packet.getA')],
    },
    {
      id: 'runB', descriptionKey: 'step.runB', whyKey: 'why.runB', activeNodes: ['taskB', 'loop', 'api'], activeConnectors: ['taskB-loop', 'loop-api'],
      nodeStates: { taskA: 'degraded', taskB: 'degraded' }, nodeNotes: { taskA: 'note.awaitGet', taskB: 'note.awaitGet', loop: 'note.idle' }, packets: [pk('b', 'loop-api', 'packet.getB')],
    },
    {
      id: 'resumeA', descriptionKey: 'step.resumeA', whyKey: 'why.resumeA', activeNodes: ['api', 'loop', 'taskA'], activeConnectors: ['loop-api', 'taskA-loop'],
      nodeStates: { taskB: 'degraded' }, nodeNotes: { taskA: 'note.resumed', taskB: 'note.awaitGet', loop: 'note.runsA' },
      packets: [pk('ra', 'loop-api', 'packet.respA', 'response', 'reverse'), pk('wa', 'taskA-loop', 'packet.resume', 'response', 'reverse')],
    },
    {
      id: 'done', descriptionKey: 'step.done', whyKey: 'why.done', activeNodes: ['api', 'loop', 'taskB'], activeConnectors: ['loop-api', 'taskB-loop'],
      nodeNotes: { taskA: 'note.finished', taskB: 'note.finished', loop: 'note.both' },
      packets: [pk('rb', 'loop-api', 'packet.respB', 'response', 'reverse'), pk('wb', 'taskB-loop', 'packet.resume', 'response', 'reverse')],
    },
    {
      id: 'blocking', descriptionKey: 'step.blocking', whyKey: 'why.blocking', activeNodes: ['taskA', 'loop', 'taskB'], activeConnectors: ['taskA-loop'],
      nodeStates: { loop: 'down', taskB: 'degraded' }, nodeNotes: { taskA: 'note.sleep', taskB: 'note.stuck' }, packets: [pk('s', 'taskA-loop', 'packet.sleep', 'error')],
    },
  ],
};
