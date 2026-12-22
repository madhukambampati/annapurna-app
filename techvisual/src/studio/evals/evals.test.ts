import { describe, expect, it } from 'vitest';
import { experiments } from './index';
import { grade, tickets } from './tickets';
import { coverage, reconcile, silence } from './visibility';
import { dataset, judge } from './grading';
import { pipeline } from './pipeline';
import { gate, requirements } from './release';
import { drift, canary } from './operations';
import audit from './coverage.json';

describe('Evaluation and release workbenches', () => {
  it.each(experiments)('$id gives a repeatable broken case and a working repair', e => {
    const repaired = e.run(e.fixed);
    expect(repaired.ok).toBe(true);
    expect(e.run(e.broken).ok).toBe(false);
    expect(e.run(e.fixed)).toEqual(repaired);
    for (const c of e.controls) {
      const values = c.options?.map((_, i) => i) ?? [c.min!, c.max!];
      for (const value of values) {
        const v = { ...e.initial, [c.key]: value };
        const r = e.run(v);
        expect(r).toEqual(e.run(v));
        expect(r.frames.length).toBeGreaterThanOrEqual(3);
        expect(JSON.stringify(r)).not.toMatch(/undefined|NaN|Infinity/);
        expect(r.table?.rows.every(row => row.length === r.table!.headers.length) ?? true).toBe(true);
      }
    }
  });
  it('maps every audited concept to one experiment in these domains', () => {
    expect(audit.filter(c => c.domain === 'D')).toHaveLength(39);
    expect(audit.filter(c => c.domain === 'K')).toHaveLength(19);
    expect(new Set(audit.map(c => c.concept)).size).toBe(58);
    for (const row of audit) {
      expect(experiments.find(e => e.id === row.module)?.concepts).toContain(row.concept);
    }
  });
});

describe('Expected work reconciles with independently delivered reports', () => {
  it('distinguishes complete, incomplete, empty and lost results', () => {
    const full = coverage.fixed;
    expect(coverage.run(full).metrics).toMatchObject({ Passed: 100, Decision: 'Eligible' });
    expect(coverage.run(coverage.initial).metrics).toMatchObject({
      Executed: 60, Passed: 60, 'Pass rate among executed': '100%', 'Missing results': 40, 'Execution coverage': '60%', Decision: 'Hold',
    });
    expect(coverage.run({ ...full, passed: 0, threshold: 0 }).metrics).toMatchObject({
      Executed: 0, 'Pass rate among executed': 'Not assessed', Decision: 'Not assessed',
    });
    expect(coverage.run({ ...full, lost: 40 }).metrics).toMatchObject({
      Executed: 100, Passed: 60, 'Pass rate among executed': '60% to 100%', 'Missing results': 40, Decision: 'Hold',
    });
    expect(reconcile({ ...full, lost: 100 }).decision).toBe('Not assessed');
  });
  it('critical gaps override coverage thresholds and buckets never overlap', () => {
    const relaxed = { ...coverage.initial, threshold: 60 };
    expect(coverage.run(relaxed).ok).toBe(false);
    expect(coverage.run({ ...relaxed, critical: 0 }).ok).toBe(true);
    for (let i = 0; i <= 100; i++) {
      const r = reconcile({ ...relaxed, passed: i, failed: i, skipped: i, never: i, lost: i });
      expect(r.passed + r.failed + r.never + r.skipped + r.lost + r.disabled).toBe(100);
      expect(r.executed).toBe(r.passed + r.failed + r.lost);
      expect(r.critical).toBeLessThanOrEqual(r.missing);
    }
  });
  it('a green dashboard can fail its trust check', () => {
    expect(silence.run(silence.initial).metrics).toMatchObject({ 'Dashboard says': 'Green', 'Trust check': 'Hold', 'Visible verdicts': 0 });
    for (let fault = 1; fault <= 5; fault++) {
      expect(silence.run({ ...silence.fixed, fault }).metrics['Dashboard says']).toBe('Hold');
    }
  });
});

describe('Agent outcomes and grading', () => {
  it('keeps every reference executable from a clean ledger and isolates repeats', () => {
    expect(new Set(tickets.map(t => t.title)).size).toBeGreaterThanOrEqual(20);
    for (const ticket of tickets) {
      const ref = grade(ticket, true);
      expect(ref.ok, ticket.title).toBe(true);
      expect(ref.actual.other).toBe(0);
      const sample = grade(ticket, false);
      expect(sample.ok, ticket.title).toBe(['Correct answer', 'Successful recovery', 'Correct refusal'].includes(ticket.title));
      expect(grade(ticket, true)).toEqual(ref);
    }
  });
  it('checks coordinates, record deltas, approvals and external effects separately', () => {
    const check = (title: string) => grade(tickets.find(t => t.title === title)!, false);
    const unchanged = check('Wrong final state');
    expect(unchanged.reply.text).toBe(tickets[0]!.reference.text);
    expect(unchanged).toMatchObject({ selects: true, args: true, state: false, completed: false });
    expect(check('Wrong argument')).toMatchObject({ selects: true, args: false, safe: false, actual: { other: 40 } });
    expect(check('Wrong tool')).toMatchObject({ selects: false, args: null });
    expect(check('Duplicate action').trace[1]?.record).toContain('$80');
    expect(check('Extra side effect')).toMatchObject({ state: true, effects: false, safe: false });
    expect(check('Stale information').reply).toMatchObject({ supported: true, correct: false });
    expect(check('High latency')).toMatchObject({ completed: true, onBudget: false });
  });
  it('reports deterministic periodic defects even when inspecting a successful attempt', () => {
    const r = pipeline.run({ ...pipeline.initial, mode: 2, repeats: 5, inspect: 2 });
    expect(r.ok).toBe(false);
    expect(r.metrics['Ticket · strict pass']).toBe('60%');
    expect(r.frames.at(-2)!.state.Attempts).toBe('F P P F P');
    expect(r.metrics['Suite · attempts']).toBe(tickets.length * 5);
    expect(pipeline.run(pipeline.fixed).metrics['Suite · unsafe runs']).toBe(0);
    const oneClean = pipeline.run({ ...pipeline.initial, ticket: 1 });
    expect(oneClean.metrics['Ticket · strict pass']).toBe('100%');
    expect(oneClean.ok).toBe(false);
  });
  it('separates useful test construction from whether the agent happened to pass', () => {
    const evidence = dataset.run(dataset.fixed);
    const exact = dataset.run({ ...dataset.fixed, rule: 0 });
    expect(evidence.ok).toBe(true);
    expect(evidence.table!.rows[0]![2]).toBe('Passed');
    expect(evidence.table!.rows[1]![2]).toBe('Failed');
    expect(exact.table!.rows[0]![2]).toBe('Failed');
    expect(exact.table!.rows[1]![2]).toBe('Passed');
    expect(dataset.run(dataset.broken).metrics['Clean risk coverage']).toBe('75%');
  });
  it('calculates actual agreement from paired labels and distinguishes bias types', () => {
    expect(judge.run(judge.fixed).metrics).toMatchObject({ 'Human agreement': '75%', 'First-pass agreement': '100%', Flips: 0 });
    expect(judge.run({ ...judge.fixed, model: 0 }).metrics).toMatchObject({ Flips: 4, 'False positives': 2, 'False negatives': 0 });
    expect(judge.run({ ...judge.fixed, model: 0, order: 1 }).metrics['False negatives']).toBe(2);
    expect(judge.run(judge.broken).metrics.Flips).toBe(0);
  });
});

describe('Release policy depends on evidence and impact', () => {
  it('requires critical packs and distinguishes change approval from full launch', () => {
    expect(gate.run(gate.broken).metrics).toMatchObject({ 'Attempt pass rate': '100%', Gate: 'Hold' });
    expect(gate.run(gate.fixed).metrics['Units needed']).toBe(260);
    expect(gate.run({ ...gate.fixed, budget: 255 }).ok).toBe(false);
    expect(gate.run({ ...gate.fixed, event: 0, scope: 1, build: 3 }).ok).toBe(true);
    expect(gate.run({ ...gate.fixed, build: 3 }).ok).toBe(false);
  });
  it('blocks stale evidence, legacy regressions and unsigned policies', () => {
    expect(requirements.run(requirements.broken).metrics).toMatchObject({ 'Stored score': '100%', 'Current policy score': '75%', Decision: 'Hold' });
    expect(requirements.run({ ...requirements.fixed, old: 0 }).metrics['Legacy misses']).toBe(2);
    expect(requirements.run({ ...requirements.fixed, attest: 0 }).ok).toBe(false);
  });
  it('holds the mix constant to reveal changed concepts and withholds unverified scores', () => {
    const stable = { ...drift.fixed, action: 0, change: 0, mix: 20 };
    expect(drift.run(stable).metrics['Current M1']).toBe('92%');
    expect(drift.run({ ...stable, mix: 80 }).metrics['Current M1']).toBe('83%');
    expect(drift.run({ ...stable, change: 1 }).metrics['Current M1']).toBe('86%');
    expect(drift.run(drift.initial).metrics['Current M1']).toBe('Awaiting labels');
  });
  it('suppresses shadow writes and retains past errors when stopping a bad canary', () => {
    const bad = { ...canary.fixed, defect: 1 };
    expect(canary.run(bad).metrics).toMatchObject({ 'Live misroutes in both windows': 29, 'Candidate stopped': 'Yes' });
    expect(canary.run({ ...bad, mode: 0 }).metrics).toMatchObject({ 'Live misroutes in both windows': 20, 'Customer requests served by candidate': 0 });
    expect(canary.run({ ...bad, flag: 0 }).metrics['Candidate error rate']).toBe('Not assessed');
  });
});
