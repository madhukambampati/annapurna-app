import type { DiagramConfig } from '../../engine';

/** Simple view: an office mailroom (NAT) and a company reception desk (reverse proxy). Strings under b.* in content/reverse-proxy-nat/en.json. */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 760,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'worker', kind: 'person', x: 90, y: 200, labelKey: 'b.node.worker', noteKey: 'b.n0', quiet: true },
      { id: 'mailroom', kind: 'letter', x: 260, y: 200, labelKey: 'b.node.mailroom', noteKey: 'b.n1', quiet: true },
      { id: 'reception', kind: 'person', x: 450, y: 200, labelKey: 'b.node.reception', noteKey: 'b.n2', quiet: true },
      { id: 'staff1', kind: 'person', x: 660, y: 80, labelKey: 'b.node.staff1', noteKey: 'b.n3', quiet: true },
      { id: 'staff2', kind: 'person', x: 660, y: 320, labelKey: 'b.node.staff2', noteKey: 'b.n3', quiet: true },
    ],
    connectors: [
      { id: 'worker-mailroom', from: 'worker', to: 'mailroom' },
      { id: 'mailroom-reception', from: 'mailroom', to: 'reception' },
      { id: 'reception-staff1', from: 'reception', to: 'staff1' },
      { id: 'reception-staff2', from: 'reception', to: 'staff2' },
    ],
    compact: { width: 360, height: 540, positions: { worker: { x: 90, y: 60 }, mailroom: { x: 90, y: 220 }, reception: { x: 90, y: 380 }, staff1: { x: 270, y: 300 }, staff2: { x: 270, y: 470 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['worker', 'mailroom'], activeConnectors: ['worker-mailroom'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['mailroom', 'reception'], activeConnectors: ['mailroom-reception'], nodeNotes: { mailroom: 'b.n4' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['reception', 'staff1'], activeConnectors: ['reception-staff1'], nodeNotes: { reception: 'b.n5' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['staff1', 'reception', 'mailroom', 'worker'], activeConnectors: ['reception-staff1', 'mailroom-reception', 'worker-mailroom'], nodeNotes: { mailroom: 'b.n4' } },
  ],
};
