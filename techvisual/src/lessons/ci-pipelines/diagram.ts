import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 340,
    tallNodes: true,
    nodes: [
      { id: 'dev', kind: 'client', x: 80, y: 90, labelKey: 'node.dev' },
      { id: 'repo', kind: 'file', x: 280, y: 90, labelKey: 'node.repo' },
      { id: 'runner', kind: 'server', x: 480, y: 90, labelKey: 'node.runner' },
      { id: 'cache', kind: 'cache', x: 480, y: 270, labelKey: 'node.cache' },
      { id: 'tests', kind: 'test', x: 680, y: 90, labelKey: 'node.tests' },
      { id: 'registry', kind: 'registry', x: 680, y: 270, labelKey: 'node.registry' },
    ],
    connectors: [
      { id: 'd-r', from: 'dev', to: 'repo' },
      { id: 'r-run', from: 'repo', to: 'runner' },
      { id: 'run-c', from: 'runner', to: 'cache' },
      { id: 'run-t', from: 'runner', to: 'tests' },
      { id: 't-reg', from: 'tests', to: 'registry' },
    ],
    compact: {
      width: 360,
      height: 560,
      positions: { dev: { x: 90, y: 60 }, repo: { x: 270, y: 60 }, runner: { x: 180, y: 220 }, cache: { x: 60, y: 360 }, tests: { x: 300, y: 360 }, registry: { x: 180, y: 510 } },
    },
  },
  steps: [
    { id: 'push', descriptionKey: 'step.push', whyKey: 'why.push', activeNodes: ['dev', 'repo'], activeConnectors: ['d-r'], packets: [pk('p', 'd-r', 'packet.push')], nodeNotes: { repo: 'note.pr' } },
    { id: 'trigger', descriptionKey: 'step.trigger', whyKey: 'why.trigger', activeNodes: ['repo', 'runner'], activeConnectors: ['r-run'], packets: [pk('t', 'r-run', 'packet.event')], nodeNotes: { runner: 'note.fresh' } },
    { id: 'cache', descriptionKey: 'step.cache', whyKey: 'why.cache', activeNodes: ['runner', 'cache'], activeConnectors: ['run-c'], packets: [pk('c', 'run-c', 'packet.deps', 'response', 'reverse')], nodeNotes: { cache: 'note.hit' } },
    { id: 'lint', descriptionKey: 'step.lint', whyKey: 'why.lint', activeNodes: ['runner'], nodeNotes: { runner: 'note.lint' } },
    { id: 'test', descriptionKey: 'step.test', whyKey: 'why.test', activeNodes: ['runner', 'tests'], activeConnectors: ['run-t'], packets: [pk('u', 'run-t', 'packet.parallel')], nodeNotes: { tests: 'note.parallel' } },
    { id: 'fail', descriptionKey: 'step.fail', whyKey: 'why.fail', activeNodes: ['tests', 'repo', 'dev'], activeConnectors: ['r-run', 'd-r'], packets: [pk('f', 'r-run', 'packet.red', 'error', 'reverse')], nodeStates: { tests: 'down' }, nodeNotes: { tests: 'note.oneFailed', repo: 'note.blocked' } },
    { id: 'fix', descriptionKey: 'step.fix', whyKey: 'why.fix', activeNodes: ['dev', 'repo', 'runner', 'tests'], activeConnectors: ['d-r', 'r-run', 'run-t'], packets: [pk('x', 'd-r', 'packet.push')], nodeStates: { tests: 'healthy' }, nodeNotes: { tests: 'note.allPassed' } },
    { id: 'artifact', descriptionKey: 'step.artifact', whyKey: 'why.artifact', activeNodes: ['tests', 'registry'], activeConnectors: ['t-reg'], packets: [pk('a', 't-reg', 'packet.image')], nodeNotes: { registry: 'note.tagged' } },
    { id: 'merge', descriptionKey: 'step.merge', whyKey: 'why.merge', activeNodes: ['repo', 'dev'], activeConnectors: ['r-run'], packets: [pk('g', 'r-run', 'packet.green', 'response', 'reverse')], nodeNotes: { repo: 'note.merged' } },
  ],
};
