import { describe, expect, it } from 'vitest';
import { sceneForLayout } from './layout';
import { validateDiagram } from './validate';
import type { Scene } from './types';

const scene: Scene = {
  width: 400,
  height: 100,
  nodes: [
    { id: 'a', kind: 'client', x: 50, y: 50, labelKey: 'a' },
    { id: 'b', kind: 'server', x: 350, y: 50, labelKey: 'b' },
  ],
  connectors: [{ id: 'ab', from: 'a', to: 'b' }],
  compact: { width: 200, height: 300, positions: { a: { x: 100, y: 50 }, b: { x: 100, y: 250 } } },
};

describe('sceneForLayout', () => {
  it('returns the wide scene unless compact is requested', () => {
    expect(sceneForLayout(scene, false)).toBe(scene);
  });

  it('applies compact positions and size', () => {
    const c = sceneForLayout(scene, true);
    expect([c.width, c.height]).toEqual([200, 300]);
    expect(c.nodes.map((n) => [n.x, n.y])).toEqual([[100, 50], [100, 250]]);
    expect(scene.nodes[0]!.x).toBe(50);
  });

  it('falls back to the wide scene when no compact layout exists', () => {
    const { compact: _unused, ...wide } = scene;
    void _unused;
    expect(sceneForLayout(wide, true)).toBe(wide);
  });

  it('validation requires every node in the compact layout', () => {
    const bad: Scene = { ...scene, compact: { width: 200, height: 300, positions: { a: { x: 100, y: 999 }, z: { x: 1, y: 1 } } } };
    const problems = validateDiagram({ scene: bad, steps: [{ id: 's', descriptionKey: 'd' }] }).join('\n');
    expect(problems).toMatch(/no position for node "b"/);
    expect(problems).toMatch(/"a" is outside the compact layout/);
    expect(problems).toMatch(/unknown node "z"/);
  });
});
