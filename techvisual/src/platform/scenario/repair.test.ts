import { describe, expect, it } from 'vitest';
import { KUBERNETES_REPAIRS } from '../../data/scenarios/kubernetesRepair';
import { findScenario } from '../../data/scenarios';
import { applyRepairAction, isRepaired, repairProblems, runRepairCheck, startRepair } from './repair';
import { choose, finishRepair, newAttempt } from './scenario';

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
