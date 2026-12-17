import { createElement } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { parseCommandLine } from '../../platform/terminal/terminal';
import CommandScene from './CommandScene';
import { plan } from './commandPlan';
import { execute, start as startAttempt } from '../commands/engine';
import type { DockerWorld } from './docker';

function observe(line: string, before: DockerWorld = plan.sim.initial()) {
  const parsed = parseCommandLine(line);
  if (!parsed.ok) throw new Error(parsed.error);
  const result = plan.sim.run(before, parsed.argv);
  expect(result.error, result.lines.join('\n')).toBeFalsy();
  return { before, after: result.world, argv: parsed.argv, lines: result.lines };
}

const [, publish, fetchPage, stop, start] = plan.guided.steps;
const launch = 'docker run --publish 8080:80 --name=web --detach shop-web:1.0';

describe('Docker command practice', () => {
  it.each([plan.guided, plan.challenge])('can complete $title and never accepts help as evidence', ({ steps }) => {
    let world = plan.sim.initial();
    for (const step of steps) {
      expect(step.check(observe('help', world))).not.toBe(true);
      const result = observe(step.example, world);
      expect(step.check(result), step.example).toBe(true);
      world = result.after;
    }
  });

  it('accepts equivalent options and grades the current request, even after a previous success', () => {
    const result = observe(launch);
    expect(publish!.check(result)).toBe(true);
    const page = observe('curl -s http://127.0.0.1:8080/', result.after);
    expect(fetchPage!.check(page)).toBe(true);
    expect(fetchPage!.check(observe('curl localhost:8080 -s', page.after))).toBe(true);
    expect(plan.sim.run(page.after, ['curl', '--bad', 'localhost:8080']).error).toBe(true);
    expect(fetchPage!.check(observe('docker logs web', page.after))).not.toBe(true);
    expect(plan.sim.run(page.after, ['curl', 'https://localhost:8080']).error).toBe(true);
    const other = observe('docker run -d -p 8081:80 shop-web:1.0', page.after);
    expect(fetchPage!.check(observe('curl localhost:8081', other.after))).not.toBe(true);
  });

  it.each([
    ['docker run -d --name web shop-web:1.0', 'without a published port'],
    ['docker run -d --name web -p 80:8080 shop-web:1.0', 'inside the container'],
    ['docker run -d --name web -p 8081:80 shop-web:1.0', 'laptop port 8081'],
  ])('explains the specific mistake in %s', (command, feedback) => {
    expect(publish!.check(observe(command))).toContain(feedback);
  });

  it('explains foreground mode without using the name or port, then allows an immediate retry', () => {
    const frame = execute(plan, plan.guided, startAttempt(plan), 'docker images');
    const attached = execute(plan, plan.guided, frame, 'docker run --name web -p 8080:80 shop-web:1.0');
    expect(attached.feedback?.message).toContain('foreground');
    expect(attached.feedback?.message).toContain('--detach');
    expect(attached.world).toBe(frame.world);
    expect(attached.passed).toBe(1);
    const retry = execute(plan, plan.guided, attached, launch);
    expect(retry.passed).toBe(2);
  });

  it('explains why --rm would prevent restarting the same container', () => {
    const before = plan.sim.initial();
    const result = plan.sim.run(before, ['docker', 'run', '--rm', '-d', '--name', 'web', '-p', '8080:80', 'shop-web:1.0']);
    expect(result.error).toBe(true);
    expect(result.lines.join(' ')).toContain('keep the container');
    expect(result.world).toEqual(before);
  });

  it('requires a new name and port in the independent challenge', () => {
    const challenge = plan.challenge.steps[0]!;
    expect(challenge.check(observe(launch))).toContain('preview');
    expect(challenge.check(observe(launch.replace('web ', 'preview ')))).toContain('9090');
  });

  it('requires real stop and start transitions on the same container', () => {
    const running = observe(launch).after;
    expect(stop!.check(observe('docker stop api', running))).not.toBe(true);
    expect(stop!.check(observe('docker rm -f web', running))).not.toBe(true);
    const stopped = observe('docker stop web', running);
    expect(stop!.check(stopped)).toBe(true);
    expect(stop!.check(observe('docker stop web', stopped.after))).not.toBe(true);
    expect(start!.check(observe('docker start web', running))).not.toBe(true);
  });

  it('shows port direction, unreachable mappings and the retained mapping while stopped', () => {
    const scene = (world: DockerWorld) => createElement(CommandScene, { world });
    const { container, rerender } = render(scene(plan.sim.initial()));
    expect(container).toHaveTextContent('Waiting for a shop container');
    rerender(scene(observe(launch.replace('8080:80', '80:8080')).after));
    expect(container).toHaveTextContent('shop listens on port 80');
    const running = observe(launch).after;
    rerender(scene(running));
    expect(container).toHaveTextContent(/LaptopPort 8080webPort 80Running/);
    rerender(scene(observe('docker stop web', running).after));
    expect(container).toHaveTextContent(/LaptopPort 8080webPort 80Stopped/);
  });
});
