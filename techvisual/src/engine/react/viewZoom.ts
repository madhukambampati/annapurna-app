export const SPEEDS = [0.5, 1, 1.5, 2] as const;
export const ZOOM_LEVELS = [1, 1.5, 2, 3] as const;

/** Next zoom level up or down from the current one (clamped to the list). */
export function stepZoom(current: number, dir: 1 | -1): number {
  const i = ZOOM_LEVELS.findIndex((z) => z === current);
  const next = Math.min(ZOOM_LEVELS.length - 1, Math.max(0, (i < 0 ? 0 : i) + dir));
  return ZOOM_LEVELS[next]!;
}

