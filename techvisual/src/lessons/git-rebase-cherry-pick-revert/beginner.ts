import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a shared class diary, your own pages, and a photocopier.
 * Strings live in content/git-rebase-cherry-pick-revert/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'diary', kind: 'book', x: 110, y: 120, labelKey: 'b.node.diary', noteKey: 'b.n1', quiet: true },
      { id: 'pages', kind: 'letter', x: 360, y: 120, labelKey: 'b.node.pages', noteKey: 'b.n2', quiet: true },
      { id: 'copier', kind: 'box', x: 610, y: 120, labelKey: 'b.node.copier', noteKey: 'b.n3', quiet: true },
    ],
    connectors: [
      { id: 'diary-pages', from: 'diary', to: 'pages' },
      { id: 'pages-copier', from: 'pages', to: 'copier' },
    ],
    compact: { width: 360, height: 420, positions: { diary: { x: 180, y: 70 }, pages: { x: 180, y: 210 }, copier: { x: 180, y: 350 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['diary', 'pages'], activeConnectors: ['diary-pages'] },
    {
      id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['diary', 'pages'], activeConnectors: ['diary-pages'], nodeNotes: { pages: 'b.n4' },
      packets: [{ id: 'p1', connectorId: 'diary-pages', direction: 'forward', tone: 'request', labelKey: 'b.p1' }],
    },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['pages'], nodeNotes: { pages: 'b.n5' } },
    {
      id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['pages', 'copier'], activeConnectors: ['pages-copier'],
      packets: [{ id: 'p2', connectorId: 'pages-copier', direction: 'forward', tone: 'request', labelKey: 'b.p2' }],
    },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['diary'], nodeNotes: { diary: 'b.n6' } },
  ],
};
