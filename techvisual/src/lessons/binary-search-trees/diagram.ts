import type { DiagramConfig } from '../../engine/types';

/** A four-key tree, with a right turn followed by a left turn. */
export function BinarySearchTreesView(simple: boolean): DiagramConfig {
  const p = simple ? 'b.' : 'tech.';
  const kind = simple ? 'letter' : 'object';
  return {
    introKey: p + 'intro',
    scene: {
      width: 700, height: 384, tallNodes: true,
      nodes: [
        { id: 'root', kind, labelKey: p + 'four', noteKey: p + 'start', x: 350, y: 54, quiet: true },
        { id: 'left', kind, labelKey: p + 'two', noteKey: p + 'lower', x: 135, y: 192, quiet: true },
        { id: 'right', kind, labelKey: p + 'six', noteKey: p + 'higher', x: 565, y: 192, quiet: true },
        { id: 'leaf', kind, labelKey: p + 'five', noteKey: p + 'between', x: 350, y: 330, quiet: true },
      ],
      connectors: [
        { id: 'to2', from: 'root', to: 'left', directed: true },
        { id: 'to6', from: 'root', to: 'right', directed: true },
        { id: 'to5', from: 'right', to: 'leaf', directed: true },
      ],
      compact: { width: 360, height: 410, positions: {
        root: { x: 180, y: 56 }, left: { x: 84, y: 205 }, right: { x: 276, y: 205 }, leaf: { x: 180, y: 354 },
      } },
    },
    steps: [
      { id: 'start', descriptionKey: p + 'ask', whyKey: p + 'whyStart', activeNodes: ['root'] },
      { id: 'greater', descriptionKey: p + 'greater', whyKey: p + 'whyGreater', activeNodes: ['root', 'right'],
        activeConnectors: ['to6'], packets: [{ id: 'goRight', connectorId: 'to6', labelKey: p + 'seek', direction: 'forward' }] },
      { id: 'smaller', descriptionKey: p + 'smaller', whyKey: p + 'whySmaller', activeNodes: ['right', 'leaf'],
        activeConnectors: ['to5'], packets: [{ id: 'goLeft', connectorId: 'to5', labelKey: p + 'seek', direction: 'forward' }] },
      { id: 'done', descriptionKey: p + 'done', whyKey: p + 'whyDone', activeNodes: ['leaf'], nodeNotes: { leaf: p + 'found' } },
    ],
  };
}

export const diagram = BinarySearchTreesView(false);
