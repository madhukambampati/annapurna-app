import type { DiagramConfig } from '../../engine/types';

/** A new priority enters the next open position, then trades places twice. */
export function PriorityHeapsView(simple: boolean): DiagramConfig {
  const p = simple ? 'b.' : 'tech.';
  const kind = simple ? 'checklist' : 'slot';
  return {
    introKey: p + 'intro',
    scene: {
      width: 700, height: 390, tallNodes: true,
      nodes: [
        { id: 'root', kind, labelKey: p + 's0', noteKey: p + 'four', quiet: true, x: 350, y: 56 },
        { id: 'left', kind, labelKey: p + 's1', noteKey: p + 'seven', quiet: true, x: 228, y: 195 },
        { id: 'right', kind, labelKey: p + 's2', noteKey: p + 'five', quiet: true, x: 526, y: 195 },
        { id: 'new', kind, labelKey: p + 's3', noteKey: p + 'two', quiet: true, x: 100, y: 334, hidden: true },
      ],
      connectors: [
        { id: 'rootLeft', from: 'root', to: 'left' }, { id: 'rootRight', from: 'root', to: 'right' },
        { id: 'leaf', from: 'left', to: 'new' },
      ],
      compact: { width: 360, height: 430, positions: {
        root: { x: 180, y: 55 }, left: { x: 120, y: 215 }, right: { x: 280, y: 215 }, new: { x: 80, y: 375 },
      } },
    },
    steps: [
      { id: 'before', descriptionKey: p + 'before', whyKey: p + 'whyBefore', activeNodes: ['root'] },
      { id: 'arrive', descriptionKey: p + 'arrive', whyKey: p + 'whyArrive', activeNodes: ['new'], nodeVisibility: { new: true } },
      { id: 'first', descriptionKey: p + 'first', whyKey: p + 'whyFirst', activeNodes: ['new', 'left'], activeConnectors: ['leaf'],
        nodeNotes: { new: p + 'seven', left: p + 'two' }, packets: [{ id: 'firstUp', connectorId: 'leaf', direction: 'reverse', labelKey: p + 'swap' }] },
      { id: 'second', descriptionKey: p + 'second', whyKey: p + 'whySecond', activeNodes: ['left', 'root'], activeConnectors: ['rootLeft'],
        nodeNotes: { left: p + 'four', root: p + 'two' }, packets: [{ id: 'secondUp', connectorId: 'rootLeft', direction: 'reverse', labelKey: p + 'swap' }] },
    ],
  };
}

export const diagram = PriorityHeapsView(false);
