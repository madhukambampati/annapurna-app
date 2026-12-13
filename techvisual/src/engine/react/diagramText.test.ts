import { describe, expect, it } from 'vitest';
import { sceneForLayout } from '../layout';
import { connectorSegment, NODE_HALF_HEIGHT } from '../geometry';
import { previewDiagram } from '../../pages/enginePreview/diagram';
import { messagePosition, nodeLines } from './diagramText';

describe('diagram text', () => {
  it('does not truncate or lose spaces when a long note wraps', () => {
    const note = 'Generates tokens as requests join and leave';
    const result = nodeLines(note, 11.5, 128);
    expect(result).toHaveLength(2);
    expect(result.join('')).toBe(note);
    expect(nodeLines('Database', 13.5, 88)).toEqual(['Database']);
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
