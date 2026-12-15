import { describe, expect, it } from 'vitest';
import { KUBERNETES_REPAIRS } from '../../data/scenarios/kubernetesRepair';
import { findScenario } from '../../data/scenarios';
import { applyRepairAction, isRepaired, repairProblems, runRepairCheck, startRepair } from './repair';
import { choose, finishRepair, newAttempt, scenarioHandler } from './scenario';

const FIX: Record<string, string> = {
  crashloopbackoff: 'secret', imagepullbackoff: 'tag', 'pending-insufficient-cpu': 'rightsize',
  oomkilled: 'stream', 'service-no-endpoints': 'selector', 'readiness-probe-failing': 'probe',
};

describe('Kubernetes repair stages', () => {
  it('covers every Kubernetes scenario and each definition is valid', () => {
    for (const id of Object.keys(FIX)) {
      const spec = KUBERNETES_REPAIRS[id];
      expect(spec, id).toBeDefined();
      expect(repairProblems(spec!), id).toEqual([]);
      expect(findScenario(id)?.repair, id).toBe(spec);
    }
  });

  it('starts broken, and only the real fix followed by a fresh check repairs it', () => {
    for (const [id, fixId] of Object.entries(FIX)) {
      const spec = KUBERNETES_REPAIRS[id]!;
      let r = runRepairCheck(spec, startRepair(spec));
      expect(r.lastCheck?.outcome, id).toBe('failing');
      r = applyRepairAction(spec, r, fixId);
      expect(r.lastCheck, `${id}: a change makes the previous check stale`).toBeNull();
      expect(isRepaired(r)).toBe(false);
      r = runRepairCheck(spec, r);
      expect(r.lastCheck?.outcome, id).toBe('healthy');
      expect(isRepaired(r)).toBe(true);
      // Any later change invalidates the verification again.
      r = applyRepairAction(spec, r, 'restart');
      expect(isRepaired(r)).toBe(false);
    }
  });

  it('treats restarts as no fix and rollbacks or removed safety settings as mitigation', () => {
    const outcome = (id: string, action: string) => runRepairCheck(KUBERNETES_REPAIRS[id]!, applyRepairAction(KUBERNETES_REPAIRS[id]!, startRepair(KUBERNETES_REPAIRS[id]!), action)).lastCheck?.outcome;
    expect(outcome('crashloopbackoff', 'restart')).toBe('failing');
    expect(outcome('crashloopbackoff', 'memory')).toBe('failing');
    expect(outcome('crashloopbackoff', 'rollback')).toBe('mitigated');
    expect(outcome('oomkilled', 'raise')).toBe('failing');
    expect(outcome('oomkilled', 'nolimit')).toBe('mitigated');
    expect(outcome('pending-insufficient-cpu', 'norequests')).toBe('mitigated');
    expect(outcome('readiness-probe-failing', 'noprobe')).toBe('mitigated');
    expect(outcome('service-no-endpoints', 'restart')).toBe('failing');
  });

  it.each([
    ['crashloopbackoff', 8], ['imagepullbackoff', 4], ['pending-insufficient-cpu', 3],
    ['oomkilled', 6], ['service-no-endpoints', 4], ['readiness-probe-failing', 6],
  ] as const)('%s can be repaired from all %i reachable states without a reset', (id, count) => {
    const spec = KUBERNETES_REPAIRS[id]!;
    const queue = [startRepair(spec)];
    const seen = new Set<string>();
    // Only the cluster state affects the next check. Histories can grow indefinitely.
    for (const progress of queue) {
      const key = JSON.stringify(progress.state);
      if (seen.has(key)) continue;
      seen.add(key);
      const checked = runRepairCheck(spec, progress);
      if (checked.state.revision === 'previous') expect(checked.lastCheck?.outcome).toBe('mitigated');
      for (const action of spec.actions) {
        const changed = applyRepairAction(spec, checked, action.id);
        expect(changed.lastCheck).toBeNull();
        expect(isRepaired(changed)).toBe(false);
        if (action.id === FIX[id]) {
          expect(changed.state.revision).toBe('candidate');
          expect(isRepaired(runRepairCheck(spec, changed)), key).toBe(true);
        }
        queue.push(changed);
      }
    }
    expect(seen.size).toBe(count);
  });

  it.each([['imagepullbackoff', 3], ['readiness-probe-failing', 2]] as const)(
    '%s keeps the old serving pods until the new release is ready', (id, replicas) => {
      const scenario = findScenario(id)!;
      const spec = scenario.repair!;
      const original = scenario.evidence[0]!.out.slice(1).map((line) => line.split(/\s+/)[0]!);
      const started = startRepair(spec);
      const changes = ['restart', 'rollback', FIX[id]!].map((action) => applyRepairAction(spec, started, action));
      for (const { state } of [started, ...changes]) {
        const { lines, outcome } = spec.check(state);
        expect(lines.filter((line) => line.includes('1/1'))).toHaveLength(replicas);
        expect(lines.at(-1)?.match(/:8080/g)).toHaveLength(replicas);
        if (outcome !== 'healthy') {
          for (const name of original.slice(0, replicas)) expect(lines.join('\n')).toContain(name);
        }
        if (outcome === 'failing') expect(lines.find((line) => line.startsWith(original.at(-1)!))).toContain('0/1');
        else expect(lines.join('\n')).not.toContain('0/1');
      }
    },
  );

  it('uses tag listing and corrects only the tag on the failing image', () => {
    const scenario = findScenario('imagepullbackoff')!;
    const handler = scenarioHandler(scenario);
    const repo = 'registry.example.com/shop/catalogue';
    expect(handler(['docker', 'search', repo]).error).toBe(true);
    expect(handler(['crane', 'ls', repo]).lines).toContain('4.1.0');
    const original = scenario.evidence.flatMap((e) => e.out).find((line) => line.trim().startsWith('Image:'))!.trim().split(/\s+/)[1]!;
    const change = scenario.repair!.actions.find((action) => action.id === 'tag')!;
    expect(original).toBe(`${repo}:4.1.O`);
    expect(change.command.split('=').at(-1)).toBe(original.replace(/O$/, '0'));
  });

  it('replaces the entire Service selector and verifies both original pods on port 8080', () => {
    const scenario = findScenario('service-no-endpoints')!;
    const spec = scenario.repair!;
    const command = spec.actions.find((action) => action.id === 'selector')!.command;
    expect(command).toContain('--type=json');
    expect(JSON.parse(command.split("'")[1]!)).toContainEqual({
      op: 'replace', path: '/spec/selector', value: { 'app.kubernetes.io/name': 'payments' },
    });
    const start = startRepair(spec);
    const fixed = applyRepairAction(spec, start, 'selector');
    for (const { state } of [start, fixed]) {
      const { lines } = spec.check(state);
      expect(lines[0]).toBe('$ kubectl get pods -l app.kubernetes.io/name=payments --show-labels');
      expect(lines.filter((line) => line.startsWith('payments-'))).toHaveLength(2);
      for (const line of scenario.evidence[0]!.out.slice(1)) {
        const [pod, , , labels] = line.split(/\s+/);
        expect(lines.find((row) => row.startsWith(pod!))).toContain(labels);
      }
    }
    expect(spec.check(start.state).lines.at(-1)).toContain('<none>');
    expect(spec.check(fixed.state).lines.at(-1)?.match(/:8080/g)).toHaveLength(2);
    expect(spec.check(applyRepairAction(spec, fixed, 'port').state).outcome).toBe('failing');
  });

  it('inserts the repair stage before solving and needs a verified check to finish', () => {
    const s = findScenario('crashloopbackoff')!;
    let a = choose(s, newAttempt(), s.rootCause.findIndex((c) => c.correct));
    a = choose(s, a, s.fix.findIndex((c) => c.correct));
    expect(a.stage).toBe('repair');
    expect(choose(s, a, 0)).toBe(a);
    expect(finishRepair(a, false).stage).toBe('repair');
    expect(finishRepair(a, true).stage).toBe('solved');
  });

  it('leaves scenarios without a repair stage unchanged', () => {
    const s = findScenario('kafka-consumer-lag')!;
    expect(s.repair).toBeUndefined();
    let a = choose(s, newAttempt(), s.rootCause.findIndex((c) => c.correct));
    a = choose(s, a, s.fix.findIndex((c) => c.correct));
    expect(a.stage).toBe('solved');
  });
});
