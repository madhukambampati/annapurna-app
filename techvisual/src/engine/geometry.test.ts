import { describe, expect, it } from 'vitest';
import { boxEdgePoint, connectorSegment, labelOffset, pointAlong } from './geometry';
import type { DiagramNode } from './types';

describe('geometry', () => {
  it('finds the edge of a box towards a target', () => {
    expect(boxEdgePoint({ x: 0, y: 0 }, { x: 100, y: 0 }, 10, 5)).toEqual({ x: 10, y: 0 });
    expect(boxEdgePoint({ x: 0, y: 0 }, { x: 0, y: -100 }, 10, 5)).toEqual({ x: 0, y: -5 });
    expect(boxEdgePoint({ x: 3, y: 3 }, { x: 3, y: 3 })).toEqual({ x: 3, y: 3 });
  });

  it('builds connector segments between node edges', () => {
    const nodes = new Map<string, DiagramNode>([
      ['a', { id: 'a', kind: 'client', x: 0, y: 0, labelKey: '' }],
      ['b', { id: 'b', kind: 'server', x: 300, y: 0, labelKey: '' }],
    ]);
    const seg = connectorSegment({ id: 'c', from: 'a', to: 'b' }, nodes)!;
    expect(seg.start.x).toBeGreaterThan(0);
    expect(seg.end.x).toBeLessThan(300);
    expect(connectorSegment({ id: 'x', from: 'a', to: 'missing' }, nodes)).toBeNull();
  });

  it('interpolates along a segment in either direction', () => {
    const seg = { start: { x: 0, y: 0 }, end: { x: 100, y: 50 } };
    expect(pointAlong(seg, 0.5)).toEqual({ x: 50, y: 25 });
    expect(pointAlong(seg, 0, 'reverse')).toEqual({ x: 100, y: 50 });
    expect(pointAlong(seg, 2)).toEqual({ x: 100, y: 50 });
  });

  it('puts labels above horizontal lines and right of vertical lines', () => {
    const h = labelOffset({ start: { x: 0, y: 0 }, end: { x: 100, y: 0 } });
    expect(h.dy).toBeLessThan(0);
    expect(h.anchor).toBe('middle');
    const hr = labelOffset({ start: { x: 100, y: 0 }, end: { x: 0, y: 0 } });
    expect(hr.dy).toBeLessThan(0);
    const v = labelOffset({ start: { x: 0, y: 0 }, end: { x: 0, y: 100 } });
    expect(v.dx).toBeGreaterThan(0);
    expect(v.anchor).toBe('start');
    expect(labelOffset({ start: { x: 0, y: 100 }, end: { x: 0, y: 0 } }).dx).toBeGreaterThan(0);
  });
});
