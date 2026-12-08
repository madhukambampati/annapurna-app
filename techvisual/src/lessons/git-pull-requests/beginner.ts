import type { DiagramConfig } from '../../engine';

/**
 * Simple view: an article goes from the author, through checks and an editor, into the magazine.
 * Strings live in content/git-pull-requests/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'author', kind: 'person', x: 110, y: 120, labelKey: 'b.node.author', noteKey: 'b.n1', quiet: true },
      { id: 'checks', kind: 'checklist', x: 360, y: 120, labelKey: 'b.node.checks', noteKey: 'b.n2', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'magazine', kind: 'book', x: 610, y: 120, labelKey: 'b.node.magazine', noteKey: 'b.n3', quiet: true },
    ],
    connectors: [
      { id: 'author-checks', from: 'author', to: 'checks', directed: true },
      { id: 'checks-magazine', from: 'checks', to: 'magazine', directed: true },
    ],
    compact: { width: 360, height: 420, positions: { author: { x: 180, y: 70 }, checks: { x: 180, y: 210 }, magazine: { x: 180, y: 350 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['author'], nodeNotes: { author: 'b.n4' } },
    {
      id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['author', 'checks'], activeConnectors: ['author-checks'],
      packets: [{ id: 'p1', connectorId: 'author-checks', direction: 'forward', tone: 'request', labelKey: 'b.p1' }],
    },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['checks'], nodeStates: { checks: 'degraded' }, nodeNotes: { checks: 'b.n5' } },
    {
      id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['author', 'checks'], activeConnectors: ['author-checks'], nodeNotes: { checks: 'b.n6' },
      packets: [{ id: 'p2', connectorId: 'author-checks', direction: 'forward', tone: 'request', labelKey: 'b.p2' }],
    },
    {
      id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['checks', 'magazine'], activeConnectors: ['checks-magazine'], nodeNotes: { checks: 'b.n6', magazine: 'b.n7' },
      packets: [{ id: 'p3', connectorId: 'checks-magazine', direction: 'forward', tone: 'response', labelKey: 'b.p3' }],
    },
  ],
};
