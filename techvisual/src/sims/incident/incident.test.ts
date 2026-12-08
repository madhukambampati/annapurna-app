import { describe, expect, it } from 'vitest';
import { script } from '../shared/labSim';
import { errorRate, fmt, INCIDENT_SIM } from './incident';

const run = (lines: string[]) => script(INCIDENT_SIM, lines);

describe('incident simulation', () => {
  it('formats times around 14:00', () => {
    expect(fmt(-10)).toBe('13:50');
    expect(fmt(5)).toBe('14:05');
    expect(fmt(75)).toBe('15:15');
  });

  it('metrics show the jump at the deploy and a flat tax-service', () => {
    const out = run(['metrics checkout']).out.join('\n');
    expect(out).toContain('13:50');
    expect(out).toContain('12.4%');
    expect(run(['metrics tax-service']).out.join('\n')).toContain('did not change');
  });

  it('scaling and restarting do not help; rollback does after the rollout', () => {
    expect(errorRate(run(['scale checkout 12', 'restart checkout', 'sleep 10']).world, 30)).toBeGreaterThan(10);
    const half = run(['rollback checkout', 'sleep 1']).world;
    expect(errorRate(half, half.now)).toBeGreaterThan(1);
    const done = run(['rollback checkout', 'sleep 3']).world;
    expect(errorRate(done, done.now)).toBeLessThan(1);
  });

  it('a wrong root cause is answered with the evidence that rules it out', () => {
    expect(run(['postmortem answer c']).out.join(' ')).toContain('timeouts at 200 ms');
  });

  it('a full walkthrough completes every task', () => {
    const lines = [
      'alerts', 'metrics checkout', 'status post "Some checkouts are failing. We are investigating and will update in 15 minutes."',
      'logs checkout --level error', 'trace 7f3a91', 'deploys', 'rollback checkout', 'sleep 5', 'metrics checkout', 'postmortem', 'postmortem answer b',
    ];
    const { world } = run(lines);
    expect(Object.entries(INCIDENT_SIM.checks).filter(([, c]) => c(world, lines)).map(([k]) => k).sort()).toEqual(Object.keys(INCIDENT_SIM.checks).sort());
  });
});
