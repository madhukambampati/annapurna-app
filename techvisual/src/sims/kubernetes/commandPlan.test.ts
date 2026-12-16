import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { parseCommandLine } from '../../platform/terminal/terminal';
import CommandScene from './CommandScene';
import { isHealthy, type Cluster } from './cluster';
import { plan } from './commandPlan';

const scene = (world: Cluster) => renderToStaticMarkup(createElement(CommandScene, { world }));

function execute(before: Cluster, line: string) {
  const parsed = parseCommandLine(line);
  if (!parsed.ok) throw new Error(parsed.error);
  const { world, lines, error } = plan.sim.run(before, parsed.argv);
  expect(error, lines.join('\n')).toBeFalsy();
  return { before, after: world, argv: parsed.argv, lines };
}

describe('Kubernetes command practice', () => {
  it.each(['guided', 'challenge'] as const)('replays every %s step and verifies the final target', mode => {
    let world = plan.sim.initial();
    for (const step of plan[mode].steps) {
      const result = execute(world, step.example);
      expect(step.check(result), step.goal).toBe(true);
      world = result.after;
    }
    const count = mode === 'guided' ? 5 : 2;
    expect(isHealthy(world, 'web')).toBe(true);
    expect(world.pods).toHaveLength(count);
    expect(scene(world)).toContain(`${count} ready · target ${count}`);
    expect(plan.sim.initial().pods).toHaveLength(3);
  });

  it('accepts aliases, namespace flags and either full list or deployment evidence', () => {
    const steps = plan.guided.steps;
    const start = plan.sim.initial();
    for (const line of ['k get deploy', 'kubectl -n default describe deployment/web', 'k get all']) {
      expect(steps[0]!.check(execute(start, line))).toBe(true);
    }
    const scaled = execute(start, 'k -n default scale deploy/web --replicas 5');
    expect(steps[1]!.check(scaled)).toBe(true);
    const settled = execute(scaled.after, 'sleep 60');
    expect(steps[2]!.check(settled)).toBe(true);
    for (const line of ['k get po', 'k get deploy web', 'k rollout status deploy/web', 'k describe deploy web']) {
      expect(steps[3]!.check(execute(settled.after, line)), line).toBe(true);
    }
    for (const line of ['k get pods -n other', 'k get nodes', 'k get po ' + settled.after.pods[0]!.name, 'k get events', 'help']) {
      expect(steps[3]!.check(execute(settled.after, line)), line).not.toBe(true);
    }
  });

  it('distinguishes a new target from running copies and responds to a partial wait', () => {
    const steps = plan.guided.steps;
    const start = plan.sim.initial();
    expect(steps[0]!.check(execute(start, 'k get deploy -n other'))).not.toBe(true);
    const scaled = execute(start, 'k scale deployment web --replicas=5').after;
    expect(scene(scaled)).toContain('3 ready · target 5');
    const report = execute(scaled, 'k get deploy');
    expect(steps[1]!.check(report)).not.toBe(true);
    expect(steps[2]!.check(report)).toMatch(/clock paused/);
    expect(report.after.tick).toBe(start.tick);
    const pending = execute(scaled, 'sleep 10');
    expect(scene(pending.after)).toContain('2 starting');
    expect(steps[2]!.check(pending)).toMatch(/still in progress/);
    expect(steps[3]!.check(execute(pending.after, 'k get pods'))).not.toBe(true);
    expect(steps[2]!.check(execute(pending.after, 'sleep 10'))).toBe(true);
  });

  it('requires a stable two-copy deployment even if the learner changes the target before verifying', () => {
    const steps = plan.challenge.steps;
    const start = plan.sim.initial();
    expect(steps[1]!.check(execute(start, 'k scale deploy web --replicas=1'))).toMatch(/requested 1/);
    const scaled = execute(start, 'k scale deploy web --replicas=2');
    const stopping = execute(scaled.after, 'sleep 10');
    expect(scene(stopping.after)).toContain('1 stopping');
    expect(steps[2]!.check(stopping)).not.toBe(true);
    const settled = execute(stopping.after, 'sleep 10');
    const changed = execute(settled.after, 'k scale deploy web --replicas=5');
    expect(steps[3]!.check(execute(changed.after, 'k get deploy'))).not.toBe(true);
  });

  it.each(['sleep 20 extra', 'sleep -2', 'k scale deploy web --replicas=5 extra', 'k scale deploy web --replicas', 'kubectl scale deployment/web --replicas=5 --bogus'])('rejects %s without changes', line => {
    const start = plan.sim.initial();
    const result = plan.sim.run(start, line.split(' '));
    expect(result.error).toBe(true);
    expect(result.world).toEqual(plan.sim.initial());
  });
});
