import type { DiagramConfig } from '../../engine';

/** Simple view: reporting a broken heater in a block of flats. Strings under b.* in content/defect-lifecycle/en.json. */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 760,
    height: 300,
    tallNodes: true,
    nodes: [
      { id: 'tenant', kind: 'person', x: 100, y: 210, labelKey: 'b.node.tenant', noteKey: 'b.n0', quiet: true },
      { id: 'form', kind: 'checklist', x: 380, y: 210, labelKey: 'b.node.form', noteKey: 'b.n1', quiet: true },
      { id: 'manager', kind: 'person', x: 380, y: 60, labelKey: 'b.node.manager', noteKey: 'b.n2', quiet: true },
      { id: 'repairer', kind: 'person', x: 660, y: 210, labelKey: 'b.node.repairer', noteKey: 'b.n3', quiet: true },
    ],
    connectors: [
      { id: 'tenant-form', from: 'tenant', to: 'form' },
      { id: 'manager-form', from: 'manager', to: 'form' },
      { id: 'form-repairer', from: 'form', to: 'repairer' },
    ],
    compact: { width: 360, height: 520, positions: { tenant: { x: 90, y: 70 }, manager: { x: 270, y: 70 }, form: { x: 180, y: 270 }, repairer: { x: 180, y: 450 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['tenant', 'form'], activeConnectors: ['tenant-form'], nodeNotes: { form: 'b.n4' } },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['manager', 'form'], activeConnectors: ['manager-form'], nodeNotes: { form: 'b.n5' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['form', 'repairer'], activeConnectors: ['form-repairer'], nodeNotes: { repairer: 'b.n6' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['tenant', 'form'], activeConnectors: ['tenant-form'], nodeNotes: { form: 'b.n7', tenant: 'b.n8' } },
  ],
};
