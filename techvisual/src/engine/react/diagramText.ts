import { labelOffset, NODE_HALF_WIDTH, pointAlong, type Point, type Segment } from '../geometry';
import type { ResolvedFrame, Scene } from '../types';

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
  const widest = (at: number) => Math.max(ems(value.slice(0, at)), ems(value.slice(at)));
  const best = breaks.reduce((a, b) => widest(a) < widest(b) ? a : b);
  return [value.slice(0, best), value.slice(best)];
}

/** Center the entire stack, reserving full line boxes for the text and its descenders.
 * Five rows cannot fit an 80-unit card. In that case use the full width for the
 * heading and move the icon alongside the status, leaving two rows for notes. */
export function nodeTextLayout(label: string, state: string, note: string | undefined, height: number, large: boolean) {
  const fullWidth = NODE_HALF_WIDTH * 2 - 16;
  const besideIcon = fullWidth - 40;
  const notes = note ? nodeLines(note, 11.5, fullWidth) : [];
  const title = nodeLines(label, 13.5, large ? fullWidth : besideIcon);
  const stacked = !!state && notes.length === 2 && title.length === 2;
  const lines = stacked ? [label] : title;
  const titleHeight = 20;
  const detailHeight = 18;
  const size = large ? (lines.length > 1 ? 32 : 46) : stacked ? 18 : 33;
  const headingHeight = lines.length * titleHeight + (state ? detailHeight : 0);
  const headingCenter = (height - notes.length * detailHeight) / 2;
  const top = headingCenter - headingHeight / 2;
  const labelY = large ? height - 11 - (lines.length - 1) * titleHeight : top + 15;
  const stateY = top + lines.length * titleHeight + 13;
  const iconCenter = stacked ? stateY - 4 : headingCenter;
  // A single heading without a status is shorter than its icon.
  const noteY = headingCenter + Math.max(headingHeight, size) / 2 + 13;
  return {
    lines, notes, titleHeight, detailHeight, labelY, stateY, noteY, iconCenter,
    centered: large || stacked,
    width: large || stacked ? fullWidth : besideIcon,
    stateWidth: besideIcon - 11,
    size,
  };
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
  scene: Scene, halfHeight: number, frame: Pick<ResolvedFrame, 'packets' | 'hiddenConnectors'>,
  segments: ReadonlyMap<string, Segment | null>, text: (key: string) => string,
) {
  const packets = frame.packets.filter(p => !frame.hiddenConnectors.has(p.connectorId));
  const reserved: LabelSpace[] = [];
  let height = Math.max(scene.height, ...scene.nodes.map(n => n.y + halfHeight + 2));
  const bottomRow = () => {
    const row = { x: scene.width / 2, y: height + 12, halfWidth: scene.width / 2 };
    height += 24;
    return row;
  };
  // Fixed edge labels and moving packets share the same space. Reserve the
  // fixed labels first so they do not jump when a packet arrives.
  const edgeLabels = new Map<string, LabelSpace>();
  for (const c of scene.connectors) {
    const segment = segments.get(c.id);
    if (!segment || !c.labelKey || frame.hiddenConnectors.has(c.id)) continue;
    const position = messagePosition(scene, halfHeight, segment, text(c.labelKey), reserved) ?? bottomRow();
    reserved.push(position);
    edgeLabels.set(c.id, position);
  }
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
    if (!position && name && (packets.length > 1 || edgeLabels.size)) position = bottomRow();
    if (position) reserved.push(position);
    return [{ p, seg, name, position }];
  });
  return { transfers, height, edgeLabels };
}
