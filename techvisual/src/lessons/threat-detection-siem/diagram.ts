import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'src', kind: 'server', x: 100, y: 190, labelKey: 'node.src', noteKey: 'note.src' },
      { id: 'siem', kind: 'database', x: 400, y: 70, labelKey: 'node.siem', noteKey: 'note.siem' },
      { id: 'rule', kind: 'checklist', x: 400, y: 310, labelKey: 'node.rule', noteKey: 'note.rule' },
      { id: 'soc', kind: 'person', x: 700, y: 190, labelKey: 'node.soc', noteKey: 'note.soc' },
    ],
    connectors: [
      { id: 'src-siem', from: 'src', to: 'siem' },
      { id: 'src-rule', from: 'src', to: 'rule' },
      { id: 'siem-soc', from: 'siem', to: 'soc' },
      { id: 'rule-soc', from: 'rule', to: 'soc' },
    ],
    compact: { width: 360, height: 540, positions: { src: { x: 180, y: 60 }, siem: { x: 90, y: 260 }, rule: { x: 270, y: 260 }, soc: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'collect', descriptionKey: 'step.collect', whyKey: 'why.collect', activeNodes: ["src", "siem"], activeConnectors: ["src-siem"], nodeNotes: { siem: 'n.collect.siem' }, packets: [pk('collect0', 'src-siem', 'p.collect.0', 'request', 'forward')] },
    { id: 'rule', descriptionKey: 'step.rule', whyKey: 'why.rule', activeNodes: ["src", "rule"], activeConnectors: ["src-rule"], nodeNotes: { rule: 'n.rule.rule' }, packets: [pk('rule0', 'src-rule', 'p.rule.0', 'request', 'forward')] },
    { id: 'alert', descriptionKey: 'step.alert', whyKey: 'why.alert', activeNodes: ["siem", "soc"], activeConnectors: ["siem-soc"], nodeNotes: { soc: 'n.alert.soc' }, packets: [pk('alert0', 'siem-soc', 'p.alert.0', 'error', 'forward')] },
    { id: 'respond', descriptionKey: 'step.respond', whyKey: 'why.respond', activeNodes: ["rule", "soc"], activeConnectors: ["rule-soc"], nodeNotes: { soc: 'n.respond.soc' }, packets: [pk('respond0', 'rule-soc', 'p.respond.0', 'response', 'reverse')] },
  ],
};
