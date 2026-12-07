import type { DiagramConfig } from '../../engine';

/**
 * Simple view: postage stamps for text, and a map of meaning.
 * Generated layout; strings live in content/tokenization-embeddings/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'text', kind: 'letter', x: 120, y: 70, labelKey: 'b.node.text', quiet: true },
      { id: 'post', kind: 'person', x: 360, y: 70, labelKey: 'b.node.post', quiet: true },
      { id: 'stamps', kind: 'checklist', x: 600, y: 70, labelKey: 'b.node.stamps', noteKey: 'b.n1', quiet: true },
      { id: 'map', kind: 'box', x: 600, y: 320, labelKey: 'b.node.map', quiet: true },
    ],
    connectors: [
      { id: 'text-post', from: 'text', to: 'post', directed: true },
      { id: 'post-stamps', from: 'post', to: 'stamps', directed: true },
      { id: 'stamps-map', from: 'stamps', to: 'map', directed: true },
    ],
    compact: { width: 360, height: 310, positions: { text: { x: 90, y: 70 }, post: { x: 270, y: 70 }, stamps: { x: 270, y: 240 }, map: { x: 90, y: 240 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['text', 'post'], activeConnectors: ['text-post'], packets: [{ id: 'p0_0', connectorId: 'text-post', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['post', 'stamps'], activeConnectors: ['post-stamps'], packets: [{ id: 'p1_0', connectorId: 'post-stamps', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeNotes: { stamps: 'b.n2' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['stamps'], nodeNotes: { post: 'b.n3' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['stamps', 'map'], activeConnectors: ['stamps-map'], packets: [{ id: 'p3_0', connectorId: 'stamps-map', direction: 'forward', tone: 'request', labelKey: 'b.p3' }], nodeNotes: { map: 'b.n4' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['map'], nodeNotes: { map: 'b.n5' } },
  ],
};
