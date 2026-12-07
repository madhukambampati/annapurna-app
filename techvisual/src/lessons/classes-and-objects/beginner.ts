import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a house plan and the houses built from it.
 * Generated layout; strings live in content/classes-and-objects/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'plan', kind: 'file', x: 360, y: 70, labelKey: 'b.node.plan', noteKey: 'b.n1', quiet: true },
      { id: 'gplan', kind: 'file', x: 600, y: 70, labelKey: 'b.node.gplan', noteKey: 'b.n2', hidden: true, quiet: true },
      { id: 'a', kind: 'box', x: 120, y: 320, labelKey: 'b.node.a', noteKey: 'b.n3', hidden: true, quiet: true },
      { id: 'b', kind: 'box', x: 360, y: 320, labelKey: 'b.node.b', noteKey: 'b.n3', hidden: true, quiet: true },
      { id: 'g', kind: 'box', x: 600, y: 320, labelKey: 'b.node.g', noteKey: 'b.n4', hidden: true, quiet: true },
    ],
    connectors: [
      { id: 'plan-a', from: 'plan', to: 'a', labelKey: 'b.c1', directed: true },
      { id: 'plan-b', from: 'plan', to: 'b', directed: true },
      { id: 'gplan-plan', from: 'gplan', to: 'plan', labelKey: 'b.c2', directed: true },
      { id: 'gplan-g', from: 'gplan', to: 'g', directed: true },
    ],
    compact: { width: 360, height: 480, positions: { plan: { x: 90, y: 70 }, gplan: { x: 90, y: 410 }, a: { x: 270, y: 70 }, b: { x: 270, y: 240 }, g: { x: 270, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['plan'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['plan', 'a'], activeConnectors: ['plan-a'], packets: [{ id: 'p1_0', connectorId: 'plan-a', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeVisibility: { a: true } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['plan', 'b'], activeConnectors: ['plan-b'], packets: [{ id: 'p2_0', connectorId: 'plan-b', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeVisibility: { b: true } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['a'], nodeNotes: { a: 'b.n5' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['gplan', 'plan'], nodeVisibility: { gplan: true } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['gplan', 'g'], activeConnectors: ['gplan-g'], packets: [{ id: 'p5_0', connectorId: 'gplan-g', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeVisibility: { g: true } },
  ],
};
