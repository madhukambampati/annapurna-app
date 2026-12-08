import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a manager asking a worker to stop, politely or by cutting the power.
 * Strings live in content/linux-processes-signals/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'manager', kind: 'person', x: 110, y: 120, labelKey: 'b.node.manager', noteKey: 'b.n1', quiet: true },
      { id: 'worker', kind: 'person', x: 360, y: 120, labelKey: 'b.node.worker', noteKey: 'b.n2', stateLabelKeys: { down: 'b.s1', degraded: 'b.s2' }, quiet: true },
      { id: 'desk', kind: 'box', x: 610, y: 120, labelKey: 'b.node.desk', noteKey: 'b.n3', stateLabelKeys: { degraded: 'b.s3' }, quiet: true },
    ],
    connectors: [
      { id: 'manager-worker', from: 'manager', to: 'worker', directed: true },
      { id: 'worker-desk', from: 'worker', to: 'desk' },
    ],
    compact: { width: 360, height: 420, positions: { manager: { x: 180, y: 70 }, worker: { x: 180, y: 210 }, desk: { x: 180, y: 350 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['worker', 'desk'], activeConnectors: ['worker-desk'] },
    {
      id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['manager', 'worker'], activeConnectors: ['manager-worker'],
      packets: [{ id: 'p1', connectorId: 'manager-worker', direction: 'forward', tone: 'request', labelKey: 'b.p1' }],
    },
    {
      id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['worker', 'desk'], activeConnectors: ['worker-desk'],
      nodeStates: { worker: 'down' }, nodeNotes: { desk: 'b.n4' },
    },
    {
      id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['manager', 'worker', 'desk'], activeConnectors: ['manager-worker'],
      nodeStates: { worker: 'down', desk: 'degraded' }, nodeNotes: { desk: 'b.n5' },
      packets: [{ id: 'p2', connectorId: 'manager-worker', direction: 'forward', tone: 'error', labelKey: 'b.p2' }],
    },
    {
      id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['manager', 'worker'], activeConnectors: ['manager-worker'],
      nodeStates: { worker: 'degraded' },
      packets: [{ id: 'p3', connectorId: 'manager-worker', direction: 'forward', tone: 'request', labelKey: 'b.p3' }],
    },
  ],
};
