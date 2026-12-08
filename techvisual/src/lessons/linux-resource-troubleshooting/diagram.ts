import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'cpu', kind: 'server', x: 150, y: 70, labelKey: 'node.cpu', noteKey: 'note.cpu', stateLabelKeys: { degraded: 'state.busy' } },
      { id: 'mem', kind: 'cache', x: 150, y: 190, labelKey: 'node.mem', noteKey: 'note.mem', stateLabelKeys: { degraded: 'state.low' } },
      { id: 'disk', kind: 'database', x: 150, y: 310, labelKey: 'node.disk', noteKey: 'note.disk', stateLabelKeys: { degraded: 'state.full' } },
      { id: 'proc', kind: 'function', x: 580, y: 130, labelKey: 'node.proc', noteKey: 'note.proc', stateLabelKeys: { degraded: 'state.runaway', down: 'state.killed' } },
      { id: 'log', kind: 'file', x: 580, y: 310, labelKey: 'node.log', noteKey: 'note.log', stateLabelKeys: { degraded: 'state.huge' } },
    ],
    connectors: [
      { id: 'cpu-proc', from: 'cpu', to: 'proc' },
      { id: 'mem-proc', from: 'mem', to: 'proc' },
      { id: 'disk-log', from: 'disk', to: 'log' },
    ],
    compact: { width: 360, height: 560, positions: { cpu: { x: 90, y: 70 }, proc: { x: 270, y: 150 }, mem: { x: 90, y: 230 }, disk: { x: 90, y: 440 }, log: { x: 270, y: 440 } } },
  },
  steps: [
    { id: 'load', descriptionKey: 'step.load', whyKey: 'why.load', activeNodes: ['cpu'], nodeStates: { cpu: 'degraded' }, nodeNotes: { cpu: 'note.load' } },
    {
      id: 'top', descriptionKey: 'step.top', whyKey: 'why.top', activeNodes: ['cpu', 'proc'], activeConnectors: ['cpu-proc'],
      nodeStates: { cpu: 'degraded', proc: 'degraded' }, nodeNotes: { cpu: 'note.load', proc: 'note.cpu380' }, packets: [pk('t', 'cpu-proc', 'packet.top')],
    },
    { id: 'free', descriptionKey: 'step.free', whyKey: 'why.free', activeNodes: ['mem'], nodeNotes: { mem: 'note.available' } },
    {
      id: 'oom', descriptionKey: 'step.oom', whyKey: 'why.oom', activeNodes: ['mem', 'proc'], activeConnectors: ['mem-proc'],
      nodeStates: { mem: 'degraded', proc: 'down' }, nodeNotes: { mem: 'note.avail0', proc: 'note.oom' }, packets: [pk('o', 'mem-proc', 'packet.oom', 'error')],
    },
    { id: 'df', descriptionKey: 'step.df', whyKey: 'why.df', activeNodes: ['disk'], nodeStates: { disk: 'degraded' }, nodeNotes: { disk: 'note.df' } },
    {
      id: 'du', descriptionKey: 'step.du', whyKey: 'why.du', activeNodes: ['disk', 'log'], activeConnectors: ['disk-log'],
      nodeStates: { disk: 'degraded', log: 'degraded' }, nodeNotes: { disk: 'note.df', log: 'note.log38' }, packets: [pk('d', 'disk-log', 'packet.du')],
    },
    {
      id: 'deleted', descriptionKey: 'step.deleted', whyKey: 'why.deleted', activeNodes: ['disk', 'log'], activeConnectors: ['disk-log'],
      nodeStates: { disk: 'degraded', log: 'degraded' }, nodeNotes: { disk: 'note.stillFull', log: 'note.deleted' }, packets: [pk('l', 'disk-log', 'packet.lsof')],
    },
    {
      id: 'fix', descriptionKey: 'step.fix', whyKey: 'why.fix', activeNodes: ['disk', 'log'], activeConnectors: ['disk-log'],
      nodeNotes: { disk: 'note.df40', log: 'note.rotated' }, packets: [pk('f', 'disk-log', 'packet.rotate', 'response')],
    },
  ],
};
