import { NODE_HALF_WIDTH } from './geometry';
import type { Scene } from './types';

/** Scene geometry to draw: the compact layout when requested and available. */
export function sceneForLayout(scene: Scene, compact: boolean): Scene {
  if (!compact || !scene.compact) return scene;
  const { width, height, positions } = scene.compact;
  return {
    ...scene,
    width,
    height,
    nodes: scene.nodes.map((n) => ({ ...n, ...(positions[n.id] ?? {}) })),
  };
}

/** Include any overhanging cards in both layout selection and the SVG viewBox. */
export function sceneBounds(scene: Scene) {
  const left = Math.min(0, ...scene.nodes.map(n => n.x - NODE_HALF_WIDTH - 2));
  const right = Math.max(scene.width, ...scene.nodes.map(n => n.x + NODE_HALF_WIDTH + 2));
  return { left, width: right - left };
}

/** Keep even the smallest text (11.5-unit notes) at 12 CSS pixels or larger. */
export const readableSize = (units: number) => Math.ceil(units * 12 / 11.5);
