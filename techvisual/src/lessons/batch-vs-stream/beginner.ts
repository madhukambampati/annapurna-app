import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'mail', kind: 'letter', x: 100, y: 190, labelKey: 'b.node.mail', noteKey: 'b.note.mail', quiet: true },
      { id: 'tray', kind: 'box', x: 400, y: 70, labelKey: 'b.node.tray', noteKey: 'b.note.tray', quiet: true },
      { id: 'phone', kind: 'person', x: 400, y: 310, labelKey: 'b.node.phone', noteKey: 'b.note.phone', quiet: true },
      { id: 'desk', kind: 'checklist', x: 700, y: 190, labelKey: 'b.node.desk', noteKey: 'b.note.desk', quiet: true },
    ],
    connectors: [
      { id: 'mail-tray', from: 'mail', to: 'tray' },
      { id: 'mail-phone', from: 'mail', to: 'phone' },
      { id: 'tray-desk', from: 'tray', to: 'desk' },
      { id: 'phone-desk', from: 'phone', to: 'desk' },
    ],
    compact: { width: 360, height: 540, positions: { mail: { x: 180, y: 60 }, tray: { x: 90, y: 260 }, phone: { x: 270, y: 260 }, desk: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["mail", "tray", "desk"], activeConnectors: ["mail-tray", "tray-desk"], nodeNotes: { tray: 'b.n.s0.tray' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["mail", "phone"], activeConnectors: ["mail-phone"], nodeNotes: { phone: 'b.n.s1.phone' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["phone", "desk"], activeConnectors: ["phone-desk"], nodeNotes: { desk: 'b.n.s2.desk' } },
  ],
};
