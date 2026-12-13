import { labelOffset, NODE_HALF_WIDTH, pointAlong, type Point, type Segment } from '../geometry';
import type { Scene } from '../types';

// SVG cannot wrap a text element. Estimate line lengths in ems without
// forcing browser layout, then fit only the longer lines to the available space.
export function ems(value: string) {
  let width = 0;
  for (const c of value) {
    if ('.,:;|! ilItf'.includes(c)) width += 0.36;
    else if ('WMwm@%→'.includes(c)) width += 0.94;
    else if (/[A-Z]/.test(c)) width += 0.73;
    else width += 0.62;
  }
  return width;
}

export function nodeLines(value: string, size: number, width: number) {
  if (ems(value) * size <= width) return [value];
  // Keep separators in textContent for selection, voice tools and tests.
  const breaks = [...value.matchAll(/\s+/g)].map(m => m.index! + m[0].length);
  if (!breaks.length) return [value];
  const best = breaks.reduce((a, b) => Math.abs(a - value.length / 2) < Math.abs(b - value.length / 2) ? a : b);
  return [value.slice(0, best), value.slice(best)];
}

/**
 * A packet name stays still while its light travels. A long name on a short
 * link can overlap both nodes, so try either side and then outside the pair.
 * The full message and both endpoint names always appear in the step facts.
 */
export function messagePosition(scene: Scene, halfHeight: number, segment: Segment, label: string): Point | undefined {
  const mid = pointAlong(segment, 0.5);
  const margin = ems(label) * 6 + 6;
  const vertical = Math.abs(segment.end.y - segment.start.y) > Math.abs(segment.end.x - segment.start.x);
  const offset = labelOffset(segment, vertical ? margin + 13 : 20);
  const candidates = [
    [offset.dx, offset.dy], [-offset.dx, -offset.dy],
    [0, -halfHeight - 15], [0, halfHeight + 15],
  ] as const;
  for (const [dx, dy] of candidates) {
    const x = mid.x + dx;
    const y = mid.y + dy;
    if (vertical && dx === 0) continue;
    if (x < margin || x > scene.width - margin || y < 11 || y > scene.height - 11) continue;
    if (scene.nodes.every(n => Math.abs(x - n.x) > NODE_HALF_WIDTH + margin || Math.abs(y - n.y) > halfHeight + 11)) {
      return { x, y };
    }
  }
}
