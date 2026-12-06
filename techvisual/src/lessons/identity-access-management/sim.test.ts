import { describe, expect, it } from 'vitest';
import { evaluate, leak } from './sim';

const base = { identity: 'readOnly' as const, action: 'read' as const, bucketDenyDelete: false, scpDenyIam: false };

describe('policy evaluation', () => {
  it('no matching allow means implicit deny', () => {
    expect(evaluate({ ...base, action: 'upload' }).decision).toBe('implicitDeny');
  });
  it('an allow in the identity policy grants access', () => {
    expect(evaluate(base).decision).toBe('allowed');
  });
  it('an explicit deny beats even an admin allow', () => {
    expect(evaluate({ ...base, identity: 'admin', action: 'deleteBucket', bucketDenyDelete: true }).decision).toBe('explicitDeny');
    expect(evaluate({ ...base, identity: 'admin', action: 'createUser', scpDenyIam: true }).decision).toBe('explicitDeny');
  });
});

describe('leaked credentials', () => {
  it('a leaked admin key is a full compromise', () => {
    expect(leak({ credential: 'adminKey', leaked: true, mfaForConsole: true }).key).toBe('fullCompromise');
  });
  it('short-lived role credentials expire', () => {
    expect(leak({ credential: 'role', leaked: true, mfaForConsole: false }).key).toBe('contained');
  });
});
