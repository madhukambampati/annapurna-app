import type { DiagramConfig } from '../../engine';

/** Simple view: signed-for parcels (TCP) vs postcards (UDP). Strings under b.* in content/tcp-udp/en.json. */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 760,
    height: 220,
    tallNodes: true,
    nodes: [
      { id: 'sender', kind: 'person', x: 100, y: 120, labelKey: 'b.node.sender', noteKey: 'b.n0', quiet: true },
      { id: 'post', kind: 'letter', x: 380, y: 120, labelKey: 'b.node.post', noteKey: 'b.n1', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'receiver', kind: 'person', x: 660, y: 120, labelKey: 'b.node.receiver', noteKey: 'b.n2', quiet: true },
    ],
    connectors: [
      { id: 'sender-post', from: 'sender', to: 'post' },
      { id: 'post-receiver', from: 'post', to: 'receiver' },
    ],
    compact: { width: 360, height: 500, positions: { sender: { x: 180, y: 60 }, post: { x: 180, y: 250 }, receiver: { x: 180, y: 440 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['sender', 'post', 'receiver'], activeConnectors: ['sender-post', 'post-receiver'], nodeNotes: { receiver: 'b.n3' } },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['sender', 'post'], activeConnectors: ['sender-post'], nodeStates: { post: 'degraded' }, nodeNotes: { sender: 'b.n4' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['sender', 'post', 'receiver'], activeConnectors: ['sender-post', 'post-receiver'], nodeNotes: { sender: 'b.n5', receiver: 'b.n3' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['sender', 'post', 'receiver'], activeConnectors: ['sender-post', 'post-receiver'], nodeStates: { post: 'degraded' }, nodeNotes: { sender: 'b.n6', receiver: 'b.n7' } },
  ],
};
