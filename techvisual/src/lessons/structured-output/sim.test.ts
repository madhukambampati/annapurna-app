import { describe, expect, it } from 'vitest';
import { extract, failureModes } from './sim';

describe('extraction quality', () => {
  it('free text cannot be parsed by code', () => {
    expect(extract({ instructions: 'specific', examples: true, output: 'text', temperature: 0 }).parsePct).toBe(0);
  });
  it('a JSON schema always parses; asking for JSON sometimes does not', () => {
    expect(extract({ instructions: 'vague', examples: false, output: 'schema', temperature: 1 }).parsePct).toBe(100);
    expect(extract({ instructions: 'vague', examples: false, output: 'jsonPrompt', temperature: 1 }).parsePct).toBeLessThan(99);
  });
  it('specific instructions fix formats', () => {
    const r = extract({ instructions: 'specific', examples: false, output: 'schema', temperature: 0 });
    expect(r.fields.every((f) => f.ok)).toBe(true);
  });
});

describe('failure modes', () => {
  const base = { injection: false, delimiters: false, maxTokens: 300, missingCurrency: false, allowNull: false };
  it('a low token limit truncates the JSON', () => {
    expect(failureModes({ ...base, maxTokens: 100 }).key).toBe('truncated');
  });
  it('instructions hidden in the document are followed unless marked as data', () => {
    expect(failureModes({ ...base, injection: true }).key).toBe('injected');
    expect(failureModes({ ...base, injection: true, delimiters: true }).key).toBe('ok');
  });
  it('a missing field is invented unless null is allowed', () => {
    expect(failureModes({ ...base, missingCurrency: true }).key).toBe('invented');
    expect(failureModes({ ...base, missingCurrency: true, allowNull: true }).key).toBe('ok');
  });
});
