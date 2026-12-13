import { describe, expect, it } from 'vitest';
import {
  crashServer, createBreakState, FAIL_THRESHOLD, MAX_EVENTS, PASS_THRESHOLD, REQUESTS_PER_SECOND, requestCosts,
  restartServer, runExperiment, setHealthChecks, SLOW_COST, statusFor, tick, type BreakState, type ExperimentInput,
} from './sim';

const base: ExperimentInput = { servers: 3, requestsPerSecond: 120, algorithm: 'round-robin', slowRequests: false };
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('runExperiment', () => {
  it('splits equal requests evenly with round robin', () => {
    const r = runExperiment(base);
    expect(r.servers.map((s) => s.requests)).toEqual([40, 40, 40]);
    expect(r.servers.map((s) => s.utilization)).toEqual([0.4, 0.4, 0.4]);
    expect(r.status).toBe('ok');
  });

  it('least connections also splits equal requests evenly', () => {
    const r = runExperiment({ ...base, algorithm: 'least-connections' });
    expect(r.servers.map((s) => s.requests)).toEqual([40, 40, 40]);
  });

  it('adding servers lowers the load on each', () => {
    const one = runExperiment({ ...base, servers: 1 });
    const four = runExperiment({ ...base, servers: 4 });
    expect(one.maxUtilization).toBeCloseTo(1.2);
    expect(one.status).toBe('overloaded');
    expect(four.maxUtilization).toBeCloseTo(0.3);
  });

  it('conserves requests and work for every algorithm', () => {
    for (const algorithm of ['round-robin', 'least-connections'] as const) {
      const r = runExperiment({ ...base, algorithm, slowRequests: true, requestsPerSecond: 200, servers: 4 });
      const costs = requestCosts(200, true);
      expect(sum(r.servers.map((s) => s.requests))).toBe(200);
      expect(sum(r.servers.map((s) => s.work))).toBe(sum(costs));
    }
  });

  it('least connections spreads uneven work better than round robin', () => {
    for (const [servers, requestsPerSecond] of [[3, 100], [4, 200], [5, 100], [5, 400]] as const) {
      const input = { ...base, servers, requestsPerSecond, slowRequests: true };
      const rr = runExperiment(input);
      const lc = runExperiment({ ...input, algorithm: 'least-connections' });
      expect(lc.maxUtilization, `${servers} servers, ${requestsPerSecond} rps`).toBeLessThan(rr.maxUtilization);
    }
  });

  it('default teaching case: slow requests overload one server under round robin only', () => {
    const input = { ...base, requestsPerSecond: 100, slowRequests: true };
    expect(runExperiment(input).status).toBe('overloaded');
    expect(runExperiment({ ...input, algorithm: 'least-connections' }).status).not.toBe('overloaded');
  });

  it('is deterministic and clamps inputs', () => {
    const input = { ...base, slowRequests: true };
    expect(runExperiment(input)).toEqual(runExperiment(input));
    expect(runExperiment({ ...base, servers: 99 }).servers).toHaveLength(6);
    expect(runExperiment({ ...base, servers: 0 }).servers).toHaveLength(1);
  });

  it('slow requests are about a fifth of traffic and cost more', () => {
    const costs = requestCosts(1000, true);
    const slow = costs.filter((c) => c === SLOW_COST).length;
    expect(slow).toBeGreaterThan(150);
    expect(slow).toBeLessThan(250);
    expect(requestCosts(50, false).every((c) => c === 1)).toBe(true);
  });

  it('classifies load', () => {
    expect(statusFor(0.5)).toBe('ok');
    expect(statusFor(0.7)).toBe('busy');
    expect(statusFor(1)).toBe('busy');
    expect(statusFor(1.01)).toBe('overloaded');
  });
});

const run = (s: BreakState, seconds: number) => {
  for (let i = 0; i < seconds; i++) s = tick(s);
  return s;
};
const server = (s: BreakState, id: string) => s.servers.find((x) => x.id === id)!;

describe('break the system', () => {
  it('healthy cluster serves every request, shared evenly', () => {
    const s = run(createBreakState(), 1);
    expect(s.last).toEqual({ ok: REQUESTS_PER_SECOND, failed: 0 });
    expect(s.servers.map((x) => x.served)).toEqual([10, 10, 10]);
  });

  it('health checks remove a crashed server after the failure threshold', () => {
    let s = crashServer(createBreakState(), 's2');
    expect(s.events.at(-1)).toMatchObject({ type: 'crashed', server: 's2' });
    s = tick(s);
    expect(server(s, 's2').inRotation).toBe(true);
    expect(s.servers.map((x) => x.sent)).toEqual([10, 10, 10]);
    expect(s.servers.map((x) => x.served)).toEqual([10, 0, 10]);
    expect(sum(s.servers.map((x) => x.served))).toBe(s.last.ok);
    expect(sum(s.servers.map((x) => x.sent - x.served))).toBe(s.last.failed);
    expect(s.last.failed).toBe(10);
    s = run(s, FAIL_THRESHOLD - 1);
    expect(server(s, 's2').inRotation).toBe(false);
    expect(s.servers.map((x) => x.sent)).toEqual([15, 0, 15]);
    expect(s.events.map((e) => e.type)).toContain('removed');
    expect(s.last).toEqual({ ok: 30, failed: 0 });
    expect(server(s, 's1').served).toBe(15);
  });

  it('a restarted server returns only after passing health checks', () => {
    let s = run(crashServer(createBreakState(), 's2'), 3);
    s = restartServer(s, 's2');
    s = tick(s);
    expect(server(s, 's2').inRotation).toBe(PASS_THRESHOLD <= 1);
    s = run(s, PASS_THRESHOLD - 1);
    expect(server(s, 's2').inRotation).toBe(true);
    expect(s.events.map((e) => e.type)).toContain('added');
    s = tick(s);
    expect(s.servers.map((x) => x.served)).toEqual([10, 10, 10]);
  });

  it('without health checks, requests keep failing on a crashed server', () => {
    let s = crashServer(createBreakState(['s1', 's2', 's3'], false), 's3');
    s = run(s, 5);
    expect(server(s, 's3').inRotation).toBe(true);
    expect(s.last.failed).toBe(10);
    expect(s.totals.failed).toBe(50);
  });

  it('turning health checks off puts every server back in rotation', () => {
    let s = run(crashServer(createBreakState(), 's1'), 3);
    expect(server(s, 's1').inRotation).toBe(false);
    s = setHealthChecks(s, false);
    expect(server(s, 's1').inRotation).toBe(true);
    expect(setHealthChecks(s, false)).toBe(s);
  });

  it('when every server is down, all requests fail', () => {
    let s = createBreakState();
    for (const id of ['s1', 's2', 's3']) s = crashServer(s, id);
    s = run(s, 3);
    expect(s.servers.every((x) => !x.inRotation)).toBe(true);
    expect(s.servers.every((x) => x.sent === 0 && x.served === 0)).toBe(true);
    expect(s.last).toEqual({ ok: 0, failed: 30 });
    expect(s.events.at(-1)!.type).toBe('noServers');
  });

  it('ignores invalid actions and keeps the event log short', () => {
    const s0 = createBreakState();
    expect(restartServer(s0, 's1')).toBe(s0);
    expect(crashServer(s0, 'nope')).toBe(s0);
    const crashed = crashServer(s0, 's1');
    expect(crashServer(crashed, 's1')).toBe(crashed);
    let s = crashServer(s0, 's1');
    for (let i = 0; i < 10; i++) s = run(i % 2 ? crashServer(s, 's1') : restartServer(s, 's1'), 2);
    expect(s.events.length).toBeLessThanOrEqual(MAX_EVENTS);
  });

  it('does not mutate previous states', () => {
    const s0 = createBreakState();
    const s1 = tick(crashServer(s0, 's2'));
    expect(s0.servers[1]!.up).toBe(true);
    expect(s0.second).toBe(0);
    expect(s1.second).toBe(1);
  });
});
