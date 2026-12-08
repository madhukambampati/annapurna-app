import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 300,
    tallNodes: true,
    nodes: [
      { id: 'shell', kind: 'client', x: 100, y: 150, labelKey: 'node.shell', noteKey: 'note.shell' },
      { id: 'kernel', kind: 'server', x: 320, y: 150, labelKey: 'node.kernel', noteKey: 'note.kernel' },
      { id: 'proc', kind: 'function', x: 540, y: 150, labelKey: 'node.proc', noteKey: 'note.running', stateLabelKeys: { degraded: 'state.stopped', down: 'state.exited' } },
      { id: 'file', kind: 'file', x: 720, y: 150, labelKey: 'node.file', noteKey: 'note.writing', stateLabelKeys: { degraded: 'state.partial' } },
    ],
    connectors: [
      { id: 'shell-kernel', from: 'shell', to: 'kernel' },
      { id: 'kernel-proc', from: 'kernel', to: 'proc' },
      { id: 'proc-file', from: 'proc', to: 'file' },
    ],
    compact: { width: 360, height: 600, positions: { shell: { x: 180, y: 70 }, kernel: { x: 180, y: 220 }, proc: { x: 180, y: 370 }, file: { x: 180, y: 520 } } },
  },
  steps: [
    {
      id: 'ps', descriptionKey: 'step.ps', whyKey: 'why.ps', activeNodes: ['shell', 'kernel', 'proc'], activeConnectors: ['shell-kernel', 'kernel-proc'],
      nodeNotes: { shell: 'note.ps' }, packets: [pk('p', 'shell-kernel', 'packet.ps')],
    },
    {
      id: 'term', descriptionKey: 'step.term', whyKey: 'why.term', activeNodes: ['shell', 'kernel', 'proc'], activeConnectors: ['shell-kernel', 'kernel-proc'],
      nodeNotes: { shell: 'note.kill' }, packets: [pk('t1', 'shell-kernel', 'packet.term'), pk('t2', 'kernel-proc', 'packet.term')],
    },
    {
      id: 'handler', descriptionKey: 'step.handler', whyKey: 'why.handler', activeNodes: ['proc', 'file'], activeConnectors: ['proc-file'],
      nodeNotes: { proc: 'note.handler', file: 'note.complete' }, packets: [pk('h', 'proc-file', 'packet.flush')],
    },
    {
      id: 'exit', descriptionKey: 'step.exit', whyKey: 'why.exit', activeNodes: ['kernel', 'proc', 'shell'], activeConnectors: ['kernel-proc', 'shell-kernel'],
      nodeStates: { proc: 'down' }, nodeNotes: { proc: 'note.exit0', file: 'note.complete', shell: 'note.status0' },
      packets: [pk('e1', 'kernel-proc', 'packet.exit', 'response', 'reverse'), pk('e2', 'shell-kernel', 'packet.exit', 'response', 'reverse')],
    },
    {
      id: 'kill', descriptionKey: 'step.kill', whyKey: 'why.kill', activeNodes: ['kernel', 'proc', 'file'], activeConnectors: ['kernel-proc', 'proc-file'],
      nodeStates: { proc: 'down', file: 'degraded' }, nodeNotes: { proc: 'note.exit137', file: 'note.partial' },
      packets: [pk('k', 'kernel-proc', 'packet.kill', 'error')],
    },
    {
      id: 'stop', descriptionKey: 'step.stop', whyKey: 'why.stop', activeNodes: ['shell', 'kernel', 'proc'], activeConnectors: ['shell-kernel', 'kernel-proc'],
      nodeStates: { proc: 'degraded' }, nodeNotes: { proc: 'note.stopped', shell: 'note.ctrlz' },
      packets: [pk('s', 'kernel-proc', 'packet.stop')],
    },
    {
      id: 'cont', descriptionKey: 'step.cont', whyKey: 'why.cont', activeNodes: ['shell', 'kernel', 'proc'], activeConnectors: ['shell-kernel', 'kernel-proc'],
      nodeNotes: { shell: 'note.fg' }, packets: [pk('c', 'kernel-proc', 'packet.cont', 'response')],
    },
  ],
};
