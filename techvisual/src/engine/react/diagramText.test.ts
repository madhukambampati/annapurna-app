import { describe, expect, it } from 'vitest';
import { sceneForLayout } from '../layout';
import { connectorSegment, NODE_HALF_HEIGHT } from '../geometry';
import { previewDiagram } from '../../pages/enginePreview/diagram';
import { messagePosition, nodeLines, nodeTextLayout } from './diagramText';

describe('diagram text', () => {
  it('does not truncate or lose spaces when a long note wraps', () => {
    const note = 'Generates tokens as requests join and leave';
    const result = nodeLines(note, 11.5, 128);
    expect(result).toHaveLength(2);
    expect(result.join('')).toBe(note);
    expect(nodeLines('Database', 13.5, 88)).toEqual(['Database']);
  });

  it('keeps a long heading, status and two-line note on separate rows inside the card', () => {
    const title = 'Kernel permission check';
    const note = 'uid 0: read/write checks skipped';
    const layout = nodeTextLayout(title, 'allowed', note, 80, false);
    expect(layout.lines).toEqual([title]);
    expect(layout.notes).toHaveLength(2);
    expect(layout.notes.join('')).toBe(note);
    expect(layout.iconCenter - layout.size / 2).toBeGreaterThan(layout.labelY + 4);
    expect(layout.stateY - layout.labelY).toBeGreaterThanOrEqual(18);
    expect(layout.noteY - layout.stateY).toBeGreaterThanOrEqual(16);
    expect(layout.noteY + layout.detailHeight + 4).toBeLessThanOrEqual(80);
  });

  it('clears the icon above a wide note when there is no status row', () => {
    const layout = nodeTextLayout('Guard', '', 'line 3: no access', 80, false);
    expect(layout.noteY - 12).toBeGreaterThan(layout.iconCenter + layout.size / 2);
  });

  it.each([true, false])('places a stationary packet label outside both nodes (compact: %s)', compact => {
    const scene = sceneForLayout(previewDiagram.scene, compact);
    const nodes = new Map(scene.nodes.map(node => [node.id, node]));
    const link = connectorSegment(scene.connectors[0]!, nodes)!;
    const label = messagePosition(scene, NODE_HALF_HEIGHT, link, 'DNS query');
    expect(label).toBeDefined();
    expect(label!.x).toBeGreaterThan(0);
    expect(label!.x).toBeLessThan(scene.width);
    for (const { x, y } of scene.nodes) {
      expect(Math.abs(label!.x - x) > 105 || Math.abs(label!.y - y) > 40).toBe(true);
    }
  });
});
