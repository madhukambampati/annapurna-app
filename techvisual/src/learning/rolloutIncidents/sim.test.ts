import { describe, expect, it } from 'vitest';
import { INCIDENT_IDS, isIncidentId, ROLLOUT_INCIDENTS } from './catalogue';
import { applyIntervention, createRollout, isRepaired, readEvidence, rolloutStatus, verifyRollout } from './sim';

describe('candidate rollout incidents', () => {
  it.each(INCIDENT_IDS)('requires a verified repair for %s', (id) => {
    const initial = createRollout(id);
    expect(rolloutStatus(initial)).toMatchObject(id === 'kubernetes-service-unreachable'
      ? { ready: true, endpoints: 0 }
      : { ready: false, endpoints: 2 });
    expect(isRepaired(initial)).toBe(false);
    const corrected = applyIntervention(initial, ROLLOUT_INCIDENTS[id].action);
    expect(isRepaired(corrected)).toBe(false);
    const verified = verifyRollout(corrected);
    expect(rolloutStatus(verified)).toMatchObject({ podStatus: 'Running', ready: true, endpoints: 3 });
    expect(isRepaired(verified)).toBe(true);
  });

  it('keeps rollback distinct from candidate repair', () => {
    const initial = createRollout('crashloopbackoff');
    const retried = verifyRollout(applyIntervention(initial, 'repeat'));
    expect(rolloutStatus(retried)).toMatchObject({ podStatus: 'CrashLoopBackOff', restarts: 4 });
    const rolledBack = verifyRollout(applyIntervention(initial, 'rollback'));
    expect(rolloutStatus(rolledBack)).toMatchObject({ podStatus: null, endpoints: 2, condition: 'rolledBack' });
    expect(isRepaired(rolledBack)).toBe(false);
    const repeated = verifyRollout(applyIntervention(rolledBack, 'repeat'));
    expect(rolloutStatus(repeated)).toMatchObject({ podStatus: 'CrashLoopBackOff', restarts: 3 });
    expect(readEvidence(repeated, 'logs').join(' ')).toContain('required setting CHECKOUT_MODE is missing');
  });

  it('can distinguish a readiness failure from a scheduling failure by its evidence', () => {
    const readiness = createRollout('failed-readiness-probe');
    expect(rolloutStatus(readiness)).toMatchObject({ podStatus: 'Running', ready: false, restarts: 0 });
    expect(readEvidence(readiness, 'events').join(' ')).toContain('/readyz returned 404');
    expect(readEvidence(readiness, 'endpoints').join(' ')).toContain('checkout-candidate  false');

    const pending = createRollout('pending-kubernetes-pod');
    expect(rolloutStatus(pending)).toMatchObject({ podStatus: 'Pending', restarts: 0 });
    expect(readEvidence(pending, 'events').join(' ')).toContain('Insufficient cpu');
    expect(readEvidence(pending, 'endpoints').join(' ')).not.toContain('checkout-candidate');
    expect(isRepaired(verifyRollout(applyIntervention(pending, 'fixProbe')))).toBe(false);
  });

  it('cannot fix a mismatched Service selector by reverting the pod rollout', () => {
    const initial = createRollout('kubernetes-service-unreachable');
    expect(readEvidence(initial, 'service')).toContain('Selector: app=payments');
    const rolledBack = verifyRollout(applyIntervention(initial, 'rollback'));
    expect(rolloutStatus(rolledBack)).toMatchObject({ podStatus: null, endpoints: 0 });
    expect(isRepaired(rolledBack)).toBe(false);
  });

  it('keeps image pull failures distinct from a container exit', () => {
    const initial = createRollout('imagepullbackoff');
    expect(rolloutStatus(initial)).toMatchObject({ podStatus: 'ImagePullBackOff', restarts: 0 });
    expect(readEvidence(initial, 'events').join(' ')).toContain('manifest unknown');
    expect(readEvidence(initial, 'logs').join(' ')).toContain('No terminated container');
  });

  it('rejects incident names outside the catalogue', () => {
    expect(isIncidentId('crashloopbackoff')).toBe(true);
    expect(isIncidentId('toString')).toBe(false);
    expect(isIncidentId(null)).toBe(false);
  });
});
