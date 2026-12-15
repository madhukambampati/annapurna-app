import { labelOffset, NODE_HALF_WIDTH, pointAlong, type Point, type Segment } from '../geometry';
import type { Packet, Scene } from '../types';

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

interface LabelSpace extends Point { halfWidth: number }

/**
 * A packet name stays still while its light travels. A long name on a short
 * link can overlap both nodes, so try either side and then outside the pair.
 * The full message and both endpoint names always appear in the step facts.
 */
export function messagePosition(
  scene: Scene, halfHeight: number, segment: Segment, label: string,
  reserved: readonly LabelSpace[] = [], clearance = 0,
): LabelSpace | undefined {
  const mid = pointAlong(segment, 0.5);
  // Half the estimated 12px text width, plus outline and breathing room.
  const margin = ems(label) * 6 + 6;
  const vertical = Math.abs(segment.end.y - segment.start.y) > Math.abs(segment.end.x - segment.start.x);
  const offset = labelOffset(segment, (vertical ? margin + 13 : 20) + clearance);
  const candidates = [
    [offset.dx, offset.dy], [-offset.dx, -offset.dy],
    [0, -halfHeight - 15], [0, halfHeight + 15],
  ] as const;
  for (const [dx, dy] of candidates) {
    const x = mid.x + dx;
    const y = mid.y + dy;
    if (vertical && dx === 0) continue;
    if (x < margin || x > scene.width - margin || y < 11 || y > scene.height - 11) continue;
    if (reserved.some(r => Math.abs(x - r.x) < r.halfWidth + margin && Math.abs(y - r.y) < 22)) continue;
    if (scene.nodes.every(n => Math.abs(x - n.x) > NODE_HALF_WIDTH + margin || Math.abs(y - n.y) > halfHeight + 11)) {
      return { x, y, halfWidth: margin };
    }
  }
}

/** Lay out the whole frame together, including the stationary reduced-motion view. */
export function packetLayout(
  scene: Scene, halfHeight: number, packets: readonly Packet[],
  segments: ReadonlyMap<string, Segment | null>, text: (key: string) => string,
) {
  const reserved: LabelSpace[] = [];
  let height = scene.height;
  const transfers = packets.flatMap(p => {
    const segment = segments.get(p.connectorId);
    if (!segment) return [];
    // A simultaneous request and reply share a link, but need separate lanes
    // even when both chevrons are stopped at its midpoint.
    const peers = packets.filter(other => other.connectorId === p.connectorId);
    const lane = ((peers.length - 1) / 2 - peers.indexOf(p)) * 20;
    const { dx, dy } = labelOffset(segment, lane);
    const shift = (pt: Point) => ({ x: pt.x + dx, y: pt.y + dy });
    const seg = { start: shift(segment.start), end: shift(segment.end) };
    const name = p.labelKey ? text(p.labelKey) : undefined;
    let position = name ? messagePosition(scene, halfHeight, segment, name, reserved, Math.abs(lane)) : undefined;
    // In a dense phone layout there may be no room beside the link. Keep
    // simultaneous labels readable in separate rows below the nodes.
    if (!position && name && packets.length > 1) {
      position = { x: scene.width / 2, y: height + 12, halfWidth: scene.width / 2 };
      height += 24;
    }
    if (position) reserved.push(position);
    return [{ p, seg, name, position }];
  });
  return { transfers, height };
}
