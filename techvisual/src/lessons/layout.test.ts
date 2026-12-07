import { describe, expect, it } from 'vitest';
import type { DiagramConfig } from '../engine';
import { NODE_HALF_WIDTH, TALL_NODE_HALF_HEIGHT } from '../engine/geometry';

/**
 * Every diagram (simple and technical view) must be readable: boxes never overlap and no arrow passes
 * through a box it does not connect, in the wide and the phone layout.
 */
const technical = import.meta.glob<DiagramConfig>('./*/diagram.ts', { eager: true, import: 'diagram' });
const views = import.meta.glob<DiagramConfig>('./*/beginner.ts', { eager: true, import: 'beginner' });

function crosses(p: { x: number; y: number }, q: { x: number; y: number }, c: { x: number; y: number }, hw: number, hh: number) {
  const [x0, y0, x1, y1] = [c.x - hw, c.y - hh, c.x + hw, c.y + hh];
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  let t0 = 0;
  let t1 = 1;
  for (const [pp, qq] of [[-dx, p.x - x0], [dx, x1 - p.x], [-dy, p.y - y0], [dy, y1 - p.y]] as const) {
    if (pp === 0) {
      if (qq < 0) return false;
    } else {
      const t = qq / pp;
      if (pp < 0) t0 = Math.max(t0, t);
      else t1 = Math.min(t1, t);
      if (t0 > t1) return false;
    }
  }
  return t0 < t1;
}

function layoutProblems(config: DiagramConfig): string[] {
  const hw = NODE_HALF_WIDTH;
  const hh = config.scene.tallNodes ? TALL_NODE_HALF_HEIGHT : 30;
  const layouts = [
    ['wide', Object.fromEntries(config.scene.nodes.map((n) => [n.id, { x: n.x, y: n.y }]))],
    ...(config.scene.compact ? [['compact', config.scene.compact.positions] as const] : []),
  ] as const;
  const problems: string[] = [];
  for (const [name, pos] of layouts) {
    const ids = Object.keys(pos);
    for (const a of ids) {
      for (const b of ids) {
        if (a < b && Math.abs(pos[a]!.x - pos[b]!.x) < 2 * hw && Math.abs(pos[a]!.y - pos[b]!.y) < 2 * hh) problems.push(`${name}: ${a} overlaps ${b}`);
      }
    }
    for (const c of config.scene.connectors) {
      for (const o of ids) {
        if (o !== c.from && o !== c.to && crosses(pos[c.from]!, pos[c.to]!, pos[o]!, hw, hh)) problems.push(`${name}: ${c.id} crosses ${o}`);
      }
    }
  }
  return problems;
}

describe('technical diagram layouts', () => {
  for (const [path, config] of Object.entries(technical)) {
    it(`${path}: no overlapping boxes or arrows through boxes`, () => {
      expect(layoutProblems(config)).toEqual([]);
    });
  }
});

describe('simple view layouts', () => {
  it('every lesson has a simple view', () => {
    expect(Object.keys(views).length).toBeGreaterThanOrEqual(33);
  });
  for (const [path, config] of Object.entries(views)) {
    it(`${path}: no overlapping boxes or arrows through boxes`, () => {
      expect(layoutProblems(config)).toEqual([]);
    });
  }
});
