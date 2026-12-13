import type { DiagramConfig } from '../../engine/types';

export function GraphRepresentationsView(simple: boolean): DiagramConfig {
  const p = simple ? 'b.' : 'tech.';
  const kind = simple ? 'person' : 'object';
  return {
    introKey: p + 'intro',
    scene: {
      width: 720, height: 344, tallNodes: true,
      nodes: [
        { id: 'A', kind, labelKey: p + 'a', noteKey: p + 'both', quiet: true, x: 94, y: 172 },
        { id: 'B', kind, labelKey: p + 'b', noteKey: p + 'direct', quiet: true, x: 360, y: 66 },
        { id: 'C', kind, labelKey: p + 'c', noteKey: p + 'direct', quiet: true, x: 360, y: 278 },
        { id: 'D', kind, labelKey: p + 'd', noteKey: p + 'end', quiet: true, x: 626, y: 172 },
      ],
      connectors: [
        { id: 'ab', from: 'A', to: 'B', directed: true }, { id: 'ac', from: 'A', to: 'C', directed: true },
        { id: 'bd', from: 'B', to: 'D', directed: true }, { id: 'cd', from: 'C', to: 'D', directed: true },
      ],
      compact: { width: 360, height: 438, positions: {
        A: { x: 180, y: 60 }, B: { x: 84, y: 219 }, C: { x: 276, y: 219 }, D: { x: 180, y: 378 },
      } },
    },
    steps: [
      { id: 'start', descriptionKey: p + 'start', whyKey: p + 'whyStart', activeNodes: ['A', 'D'] },
      { id: 'close', descriptionKey: p + 'close', whyKey: p + 'whyClose', activeNodes: ['B'],
        connectorVisibility: { bd: false }, nodeNotes: { B: p + 'closed' } },
      { id: 'first', descriptionKey: p + 'first', whyKey: p + 'whyFirst', activeNodes: ['A', 'C'], activeConnectors: ['ac'],
        packets: [{ id: 'leg1', connectorId: 'ac', labelKey: p + 'leg1', direction: 'forward' }] },
      { id: 'second', descriptionKey: p + 'second', whyKey: p + 'whySecond', activeNodes: ['C', 'D'], activeConnectors: ['cd'],
        packets: [{ id: 'leg2', connectorId: 'cd', labelKey: p + 'leg2', direction: 'forward' }] },
    ],
  };
}

export const diagram = GraphRepresentationsView(false);
