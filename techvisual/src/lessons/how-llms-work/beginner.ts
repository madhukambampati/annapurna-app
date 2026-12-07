import type { DiagramConfig } from '../../engine';

/**
 * Simple view: phone-keyboard autocomplete that writes one word at a time.
 * Generated layout; strings live in content/how-llms-work/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'you', kind: 'person', x: 120, y: 70, labelKey: 'b.node.you', quiet: true },
      { id: 'text', kind: 'letter', x: 360, y: 70, labelKey: 'b.node.text', noteKey: 'b.n1', quiet: true },
      { id: 'kb', kind: 'model', x: 600, y: 70, labelKey: 'b.node.kb', noteKey: 'b.n2', quiet: true },
      { id: 'opts', kind: 'checklist', x: 600, y: 320, labelKey: 'b.node.opts', noteKey: 'b.n3', quiet: true },
    ],
    connectors: [
      { id: 'you-text', from: 'you', to: 'text', directed: true },
      { id: 'text-kb', from: 'text', to: 'kb', directed: true },
      { id: 'kb-opts', from: 'kb', to: 'opts', directed: true },
      { id: 'opts-text', from: 'opts', to: 'text', directed: true },
    ],
    compact: { width: 360, height: 310, positions: { you: { x: 90, y: 70 }, text: { x: 270, y: 70 }, kb: { x: 270, y: 240 }, opts: { x: 90, y: 240 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['you', 'text'], activeConnectors: ['you-text'], packets: [{ id: 'p0_0', connectorId: 'you-text', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { text: 'b.n4' } },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['kb'], activeConnectors: ['text-kb'], packets: [{ id: 'p1_0', connectorId: 'text-kb', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { kb: 'b.n5' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['kb', 'opts'], activeConnectors: ['kb-opts'], packets: [{ id: 'p2_0', connectorId: 'kb-opts', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeNotes: { opts: 'b.n6' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['opts', 'text'], activeConnectors: ['opts-text'], packets: [{ id: 'p3_0', connectorId: 'opts-text', direction: 'forward', tone: 'request', labelKey: 'b.p3' }], nodeNotes: { text: 'b.n7' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['text', 'kb'], activeConnectors: ['text-kb'], packets: [{ id: 'p4_0', connectorId: 'text-kb', direction: 'forward', tone: 'request', labelKey: 'b.p4' }] },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['text'], nodeNotes: { text: 'b.n8', kb: 'b.n9', opts: 'b.n10' } },
  ],
};
