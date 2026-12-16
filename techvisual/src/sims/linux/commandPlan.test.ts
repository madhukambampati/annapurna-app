import { describe, expect, it } from 'vitest';
import { parseCommandLine } from '../../platform/terminal/terminal';
import { DEBUG_LOG, diskPct, type LinuxWorld } from './linux';
import { plan } from './commandPlan';

function observe(line: string, before = plan.sim.initial()) {
  const parsed = parseCommandLine(line);
  if (!parsed.ok) throw new Error(parsed.error);
  const { world, lines, error } = plan.sim.run(before, parsed.argv);
  if (error) throw new Error(lines.join('\n'));
  return { before, after: world, argv: parsed.argv, lines };
}

function walk(mode: 'guided' | 'challenge', commands?: string[]): LinuxWorld {
  let world = plan.sim.initial();
  plan[mode].steps.forEach((step, index) => {
    const run = observe(commands?.[index] ?? step.example, world);
    expect(step.check(run), step.goal).toBe(true);
    world = run.after;
  });
  return world;
}

describe('Linux command practice', () => {
  it.each(['guided', 'challenge'] as const)('%s examples repair the service without deleting the log', mode => {
    const result = walk(mode);
    expect(result.shopApi).toBe('active');
    expect(result.debugDeleted).toBe(false);
    expect(diskPct(result)).toBe(43);
  });

  it('accepts alternative observations and equivalent service actions', () => {
    walk('guided', [
      'sudo journalctl --unit shop-api.service -n 3',
      'ls -lh /var/log/shop',
      `sudo truncate -s 0 ${DEBUG_LOG}`,
      'sudo systemctl start shop-api.service',
      'systemctl status shop-api.service',
    ]);
    walk('challenge', [
      'sudo df -h',
      'sudo du -hs /var/log/shop/*',
      `truncate -s 0 ${DEBUG_LOG}`,
      'systemctl restart shop-api',
      'journalctl -u shop-api',
    ]);
  });

  it('needs current evidence of the failed write, file sizes and disk usage', () => {
    const guided = plan.guided.steps;
    const recorded = observe('journalctl -u shop-api').after;
    expect(guided[0]!.check(observe('journalctl -u shop-api -n 1', recorded))).toMatch(/original error/);
    expect(guided[1]!.check(observe('du -sh /var/log/*'))).toMatch(/one level deeper/);
    expect(plan.challenge.steps[0]!.check(observe('free -h'))).toMatch(/Memory/);
    expect(guided[1]!.check(observe(`truncate -s 0 ${DEBUG_LOG}`))).toMatch(/Undo/);
  });

  it('requires measurement commands that would also show the requested information on Linux', () => {
    const sizes = plan.guided.steps[1]!;
    expect(sizes.check(observe('ls /var/log/shop'))).toMatch(/long listing/);
    expect(sizes.check(observe('du -sh /var/log/shop'))).toMatch(/folder itself/);
    expect(plan.challenge.steps[0]!.check(observe('df -h /dev/shm'))).not.toBe(true);
  });

  it('flags a deleted file held open by the log collector and an unrelated restart', () => {
    const deleted = observe(`rm ${DEBUG_LOG}`);
    expect(plan.guided.steps[2]!.check(deleted)).toMatch(/open/);
    expect(diskPct(deleted.after)).toBeGreaterThanOrEqual(98);
    const free = observe(`truncate -s 0 ${DEBUG_LOG}`).after;
    expect(plan.guided.steps[3]!.check(observe('systemctl restart log-shipper', free))).toMatch(/still stopped/);
  });

  it('distinguishes a current status check from a service start event', () => {
    const running = walk('guided');
    const status = plan.guided.steps[4]!;
    const recorded = plan.challenge.steps[4]!;
    expect(status.check(observe('systemctl status log-shipper', running))).not.toBe(true);
    expect(status.check(observe('systemctl status shop-api'))).not.toBe(true);
    expect(status.check(observe('journalctl -u shop-api', running))).not.toBe(true);
    expect(recorded.check(observe('systemctl status shop-api', running))).not.toBe(true);
    expect(recorded.check(observe('journalctl -u shop-api -n 0', running))).not.toBe(true);
  });
});
