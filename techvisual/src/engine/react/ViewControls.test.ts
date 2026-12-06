import { describe, expect, it } from 'vitest';
import { stepZoom, ZOOM_LEVELS } from './ViewControls';

describe('stepZoom', () => {
  it('moves through the zoom levels and stops at the ends', () => {
    expect(stepZoom(1, 1)).toBe(1.5);
    expect(stepZoom(1.5, 1)).toBe(2);
    expect(stepZoom(3, 1)).toBe(3);
    expect(stepZoom(1, -1)).toBe(1);
    expect(stepZoom(2, -1)).toBe(1.5);
    expect(stepZoom(1.25, 1)).toBe(ZOOM_LEVELS[1]);
  });
});
