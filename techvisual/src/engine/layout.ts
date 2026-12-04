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
