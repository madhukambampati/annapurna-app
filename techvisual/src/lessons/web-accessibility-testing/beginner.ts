import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'visitor', kind: 'person', x: 100, y: 190, labelKey: 'b.node.visitor', noteKey: 'b.note.visitor', quiet: true },
      { id: 'door', kind: 'box', x: 400, y: 70, labelKey: 'b.node.door', noteKey: 'b.note.door', quiet: true },
      { id: 'sign', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.sign', noteKey: 'b.note.sign', quiet: true },
      { id: 'office', kind: 'box', x: 700, y: 190, labelKey: 'b.node.office', noteKey: 'b.note.office', quiet: true },
    ],
    connectors: [
      { id: 'visitor-door', from: 'visitor', to: 'door' },
      { id: 'visitor-sign', from: 'visitor', to: 'sign' },
      { id: 'door-office', from: 'door', to: 'office' },
      { id: 'sign-office', from: 'sign', to: 'office' },
    ],
    compact: { width: 360, height: 540, positions: { visitor: { x: 180, y: 60 }, door: { x: 90, y: 260 }, sign: { x: 270, y: 260 }, office: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["visitor", "door"], activeConnectors: ["visitor-door"], nodeNotes: { door: 'b.n.s0.door' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["visitor", "sign"], activeConnectors: ["visitor-sign"], nodeNotes: { sign: 'b.n.s1.sign' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["door", "office"], activeConnectors: ["door-office"], nodeNotes: { office: 'b.n.s2.office' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["sign", "office"], activeConnectors: ["sign-office"], nodeNotes: { office: 'b.n.s3.office' } },
  ],
};
