import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a night supervisor who restarts a machine when it stops, and the logbook everyone writes in.
 * Strings live in content/linux-services-logs/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'supervisor', kind: 'person', x: 110, y: 120, labelKey: 'b.node.supervisor', noteKey: 'b.n1', quiet: true },
      { id: 'machine', kind: 'server', x: 360, y: 120, labelKey: 'b.node.machine', noteKey: 'b.n2', stateLabelKeys: { down: 'b.s1' }, quiet: true },
      { id: 'logbook', kind: 'book', x: 610, y: 120, labelKey: 'b.node.logbook', noteKey: 'b.n3', quiet: true },
    ],
    connectors: [
      { id: 'supervisor-machine', from: 'supervisor', to: 'machine', directed: true },
      { id: 'machine-logbook', from: 'machine', to: 'logbook', directed: true },
    ],
    compact: { width: 360, height: 420, positions: { supervisor: { x: 180, y: 70 }, machine: { x: 180, y: 210 }, logbook: { x: 180, y: 350 } } },
  },
  steps: [
    {
      id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['supervisor', 'machine'], activeConnectors: ['supervisor-machine'],
      packets: [{ id: 'p1', connectorId: 'supervisor-machine', direction: 'forward', tone: 'request', labelKey: 'b.p1' }],
    },
    {
      id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['machine', 'logbook'], activeConnectors: ['machine-logbook'],
      packets: [{ id: 'p2', connectorId: 'machine-logbook', direction: 'forward', tone: 'request', labelKey: 'b.p2' }],
    },
    {
      id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['machine', 'logbook'], activeConnectors: ['machine-logbook'], nodeStates: { machine: 'down' }, nodeNotes: { logbook: 'b.n4' },
      packets: [{ id: 'p3', connectorId: 'machine-logbook', direction: 'forward', tone: 'error', labelKey: 'b.p3' }],
    },
    {
      id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['supervisor', 'machine'], activeConnectors: ['supervisor-machine'], nodeNotes: { supervisor: 'b.n5' },
      packets: [{ id: 'p4', connectorId: 'supervisor-machine', direction: 'forward', tone: 'request', labelKey: 'b.p4' }],
    },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['supervisor', 'logbook'], nodeNotes: { supervisor: 'b.n6', logbook: 'b.n4' } },
  ],
};
