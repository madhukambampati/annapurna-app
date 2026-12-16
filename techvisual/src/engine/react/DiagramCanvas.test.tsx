import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import en from '../../../content/http-methods-status-codes/en.json';
import { makeText } from '../../lesson-kit/text';
import { diagram } from '../../lessons/http-methods-status-codes/diagram';
import { LESSONS } from '../../lessons/registry';
import { connectorSegment, NODE_HALF_HEIGHT, resolveFrame, sceneForLayout, TALL_NODE_HALF_HEIGHT, type DiagramConfig } from '../index';
import { DiagramCanvas } from './DiagramCanvas';
import { ems, packetLayout } from './diagramText';

describe('simultaneous messages', () => {
  it.each([[false, false], [true, false], [false, true], [true, true]])(
    'shows both GET and 404 without overlapping arrows or labels (compact %s, reduced %s)', (compact, reducedMotion) => {
      const scene = sceneForLayout(diagram.scene, compact);
      const { container } = render(<DiagramCanvas scene={scene} frame={resolveFrame(diagram, 2)}
        title="HTTP" text={makeText(en.strings)} stateLabel={s => s} reducedMotion={reducedMotion} />);
      const labels = Array.from(container.querySelectorAll('.packet__label'));
      expect(labels.map(el => el.textContent)).toEqual(['GET /orders/99', '404']);
      const [a, b] = labels.map(el => ({ x: Number(el.getAttribute('x')), y: Number(el.getAttribute('y')), width: ems(el.textContent!) * 12 }));
      expect(Math.abs(a!.x - b!.x) >= (a!.width + b!.width) / 2 || Math.abs(a!.y - b!.y) >= 22).toBe(true);
      const midpoints = Array.from(container.querySelectorAll<SVGGElement>('[data-packet]'), el => {
        const pos = (key: string) => parseFloat(el.style.getPropertyValue('--' + key));
        return [(pos('from-x') + pos('to-x')) / 2, (pos('from-y') + pos('to-y')) / 2];
      });
      expect(midpoints[0]).not.toEqual(midpoints[1]);
      expect(container.querySelectorAll('[data-packet].is-static')).toHaveLength(reducedMotion ? 2 : 0);
    });

  it('fits exceptionally long messages to distinct rows within the mobile viewBox', () => {
    const scene = sceneForLayout(diagram.scene, true);
    const { container } = render(<DiagramCanvas scene={scene} frame={resolveFrame(diagram, 2)}
      title="HTTP" text={key => key.startsWith('packet.') ? key.repeat(8) : key} stateLabel={s => s} reducedMotion />);
    const labels = Array.from(container.querySelectorAll('.packet__label'));
    expect(labels).toHaveLength(2);
    const height = Number(container.querySelector('svg')!.getAttribute('viewBox')!.split(' ')[3]);
    for (const label of labels) {
      expect(label.getAttribute('textLength')).toBe(String(scene.width - 16));
      expect(Number(label.getAttribute('y'))).toBeLessThan(height);
    }
    expect(labels[0]!.getAttribute('y')).not.toEqual(labels[1]!.getAttribute('y'));
  });

  it('separates connector and packet labels in both layouts of every published diagram', async () => {
    const technical = import.meta.glob<{ diagram: DiagramConfig }>('../../lessons/*/diagram.ts');
    const beginner = import.meta.glob<{ beginner: DiagramConfig }>('../../lessons/*/beginner.ts');
    const content = import.meta.glob<{ default: { strings: Record<string, string> } }>('../../../content/*/en.json');
    let checked = 0;
    for (const { id } of LESSONS) {
      const configs = [(await technical[`../../lessons/${id}/diagram.ts`]!()).diagram, (await beginner[`../../lessons/${id}/beginner.ts`]!()).beginner];
      const text = makeText((await content[`../../../content/${id}/en.json`]!()).default.strings);
      for (const config of configs) for (const compact of [false, true]) {
        const scene = sceneForLayout(config.scene, compact);
        const hh = scene.tallNodes ? TALL_NODE_HALF_HEIGHT : NODE_HALF_HEIGHT;
        const nodes = new Map(scene.nodes.map(n => [n.id, n]));
        const segments = new Map(scene.connectors.map(c => [c.id, connectorSegment(c, nodes, hh)]));
        for (const [i, step] of config.steps.entries()) {
          const frame = resolveFrame(config, i);
          const packets = frame.packets.filter(p => !frame.hiddenConnectors.has(p.connectorId));
          const edges = scene.connectors.filter(c => c.labelKey && !frame.hiddenConnectors.has(c.id));
          if (packets.length < 2 && !edges.length) continue;
          const { transfers, height, edgeLabels } = packetLayout(scene, hh, frame, segments, text);
          const labels = [...edgeLabels.values(), ...transfers.flatMap(t => t.position ? [t.position] : [])];
          const ref = `${id}/${step.id} at ${scene.width}px`;
          expect(labels, ref).toHaveLength(edges.length + packets.filter(p => p.labelKey).length);
          for (const [index, a] of labels.entries()) {
            expect(a.x - a.halfWidth, ref).toBeGreaterThanOrEqual(0);
            expect(a.x + a.halfWidth, ref).toBeLessThanOrEqual(scene.width);
            expect(a.y + 11, ref).toBeLessThanOrEqual(height);
            for (const b of labels.slice(index + 1)) {
              expect(Math.abs(a.x - b.x) >= a.halfWidth + b.halfWidth || Math.abs(a.y - b.y) >= 22, ref).toBe(true);
            }
          }
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(300);
  }, 30_000);
});
