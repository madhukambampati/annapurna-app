import type { Connector, DiagramNode, PacketDirection } from './types';

export interface Point {
  x: number;
  y: number;
}

/** Half-size of a node box in scene units (nodes are drawn as rounded boxes). */
export const NODE_HALF_WIDTH = 72;
export const NODE_HALF_HEIGHT = 30;
/** Half-height of nodes in scenes with tallNodes (room for a note line). */
export const TALL_NODE_HALF_HEIGHT = 40;

/**
 * Where a line from the centre of `from` towards `to` leaves the node box.
 * Keeps connectors and packets from being drawn underneath node boxes.
 */
export function boxEdgePoint(from: Point, to: Point, hw = NODE_HALF_WIDTH, hh = NODE_HALF_HEIGHT): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (dx === 0 && dy === 0) return { ...from };
  const scale = 1 / Math.max(Math.abs(dx) / hw, Math.abs(dy) / hh);
  return { x: from.x + dx * scale, y: from.y + dy * scale };
}

export interface Segment {
  start: Point;
  end: Point;
}

export function connectorSegment(
  connector: Connector,
  nodes: Map<string, DiagramNode>,
  halfHeight = NODE_HALF_HEIGHT,
): Segment | null {
  const a = nodes.get(connector.from);
  const b = nodes.get(connector.to);
  if (!a || !b) return null;
  return { start: boxEdgePoint(a, b, NODE_HALF_WIDTH, halfHeight), end: boxEdgePoint(b, a, NODE_HALF_WIDTH, halfHeight) };
}

/** Point at fraction t (0..1) along a segment, honouring packet direction. */
export function pointAlong(seg: Segment, t: number, direction: PacketDirection = 'forward'): Point {
  const k = Math.min(Math.max(t, 0), 1);
  const [s, e] = direction === 'forward' ? [seg.start, seg.end] : [seg.end, seg.start];
  return { x: s.x + (e.x - s.x) * k, y: s.y + (e.y - s.y) * k };
}

/**
 * Offset for a packet label: perpendicular to the connector, above horizontal
 * lines and to the right of vertical ones, so it never covers a node.
 */
export function labelOffset(seg: Segment, distance = 18): { dx: number; dy: number; anchor: 'start' | 'middle' } {
  const vx = seg.end.x - seg.start.x;
  const vy = seg.end.y - seg.start.y;
  const len = Math.hypot(vx, vy) || 1;
  let nx = -vy / len;
  let ny = vx / len;
  // Prefer pointing up (negative y); for near-vertical lines prefer right.
  if (Math.abs(nx) > Math.abs(ny) ? nx < 0 : ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  return { dx: nx * distance, dy: ny * distance, anchor: Math.abs(nx) > Math.abs(ny) ? 'start' : 'middle' };
}

/** Packets travel between these fractions so they never sit on top of a node box. */
export const PACKET_START = 0.1;
export const PACKET_END = 0.9;

export const FIT_VIEW = { zoom: 1, x: 0.5, y: 0.5 };
export type DiagramView = typeof FIT_VIEW;
