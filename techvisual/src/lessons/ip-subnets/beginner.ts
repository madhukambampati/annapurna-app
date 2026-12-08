import type { DiagramConfig } from '../../engine';

/** Simple view: houses on a street and a post office for other streets. Strings under b.* in content/ip-subnets/en.json. */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 780,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'house1', kind: 'box', x: 100, y: 80, labelKey: 'b.node.house1', noteKey: 'b.n0', quiet: true },
      { id: 'house2', kind: 'box', x: 100, y: 300, labelKey: 'b.node.house2', noteKey: 'b.n1', quiet: true },
      { id: 'post', kind: 'letter', x: 400, y: 190, labelKey: 'b.node.post', noteKey: 'b.n2', quiet: true },
      { id: 'house3', kind: 'box', x: 680, y: 190, labelKey: 'b.node.house3', noteKey: 'b.n3', quiet: true },
    ],
    connectors: [
      { id: 'house1-house2', from: 'house1', to: 'house2' },
      { id: 'house1-post', from: 'house1', to: 'post' },
      { id: 'post-house3', from: 'post', to: 'house3' },
    ],
    compact: { width: 360, height: 540, positions: { house1: { x: 90, y: 70 }, house2: { x: 270, y: 70 }, post: { x: 180, y: 270 }, house3: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['house1', 'house2'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['house1', 'house2'], activeConnectors: ['house1-house2'], nodeNotes: { house1: 'b.n4' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['house1', 'post'], activeConnectors: ['house1-post'], nodeNotes: { house1: 'b.n5' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['post', 'house3'], activeConnectors: ['post-house3'], nodeNotes: { post: 'b.n6' } },
  ],
};
