import { describe, expect, it } from 'vitest';
import { reconcile, tamper } from './sim';

describe('reconciliation', () => {
  it('a ReplicaSet replaces every deleted pod', () => {
    expect(reconcile(3, 1, true)).toEqual({ during: 2, after: 3, created: 1 });
    expect(reconcile(3, 3, true)).toEqual({ during: 0, after: 3, created: 3 });
  });
  it('bare pods are not replaced', () => {
    expect(reconcile(3, 1, false)).toEqual({ during: 2, after: 2, created: 0 });
  });
  it('cannot delete more pods than exist', () => {
    expect(reconcile(2, 6, true)).toEqual({ during: 0, after: 2, created: 2 });
  });
});

describe('changing things under a Deployment', () => {
  it('scaling the ReplicaSet directly is undone by the Deployment', () => {
    expect(tamper('scaleRs', true)).toMatchObject({ key: 'reverted', during: 5, after: 3 });
  });
  it('deleting the ReplicaSet causes a brief outage, then it is recreated', () => {
    expect(tamper('deleteRs', true)).toMatchObject({ key: 'recreated', during: 0, after: 3 });
  });
  it('an edit to one pod is lost when the pod is replaced', () => {
    expect(tamper('editPod', true).key).toBe('drift');
  });
  it('a deleted bare pod stays gone', () => {
    expect(tamper('deletePod', false)).toMatchObject({ key: 'bareGone', after: 2 });
  });
});
