import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a desk, a tray of pages ready to file, and a numbered album.
 * Strings live in content/git-commits-history/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'desk', kind: 'person', x: 110, y: 120, labelKey: 'b.node.desk', noteKey: 'b.n1', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'tray', kind: 'box', x: 360, y: 120, labelKey: 'b.node.tray', noteKey: 'b.n2', quiet: true },
      { id: 'album', kind: 'book', x: 610, y: 120, labelKey: 'b.node.album', noteKey: 'b.n3', quiet: true },
    ],
    connectors: [
      { id: 'desk-tray', from: 'desk', to: 'tray', directed: true },
      { id: 'tray-album', from: 'tray', to: 'album', directed: true },
    ],
    compact: { width: 360, height: 420, positions: { desk: { x: 180, y: 70 }, tray: { x: 180, y: 210 }, album: { x: 180, y: 350 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['desk'], nodeStates: { desk: 'degraded' }, nodeNotes: { desk: 'b.n4' } },
    {
      id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['desk', 'tray'], activeConnectors: ['desk-tray'], nodeNotes: { tray: 'b.n5' },
      packets: [{ id: 'p1', connectorId: 'desk-tray', direction: 'forward', tone: 'request', labelKey: 'b.p1' }],
    },
    {
      id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['tray', 'album'], activeConnectors: ['tray-album'], nodeNotes: { tray: 'b.n2', album: 'b.n6' },
      packets: [{ id: 'p2', connectorId: 'tray-album', direction: 'forward', tone: 'request', labelKey: 'b.p2' }],
    },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['album'], nodeNotes: { album: 'b.n7' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['album'], nodeNotes: { album: 'b.n8' } },
  ],
};
